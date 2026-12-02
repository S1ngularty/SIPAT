import { useCallback, useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { useSignIn } from "@clerk/expo";
import showToast from "../../../helper/toast";
import { AuthNavigationProp } from "../../scan/types/navigationTypes";
import { MIN_PASSWORD_LENGTH } from "../../profile/hooks/useChangePassword";

export type ForgotPasswordStage = 1 | 2 | 3;

const CODE_LENGTH = 6;
const RESEND_SECONDS = 30;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const emptyCode = () => Array<string>(CODE_LENGTH).fill("");

/** Pulls the friendliest message out of a Clerk error shape. */
const getErrorMessage = (error: unknown, fallback: string) => {
  const clerkError = error as {
    code?: string;
    message?: string;
    longMessage?: string;
    errors?: Array<{ message?: string; longMessage?: string }>;
  };

  if (clerkError?.code === "form_identifier_not_found") {
    return "No account was found with that email address.";
  }

  return (
    clerkError?.longMessage ??
    clerkError?.message ??
    clerkError?.errors?.[0]?.longMessage ??
    clerkError?.errors?.[0]?.message ??
    fallback
  );
};

/**
 * Drives Clerk's email password-reset flow:
 *   email -> reset code -> new password.
 *
 * A successful reset completes the Clerk session and lets the root navigator
 * take the user straight to Home.
 */
export default function useForgotPassword() {
  const { signIn } = useSignIn();
  const navigation = useNavigation<AuthNavigationProp>();

  const [stage, setStage] = useState<ForgotPasswordStage>(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState<string[]>(emptyCode);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resendTimer, setResendTimer] = useState(RESEND_SECONDS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (stage !== 2 || resendTimer <= 0) return;

    const timer = setTimeout(() => {
      setResendTimer((current) => current - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [stage, resendTimer]);

  const clearError = useCallback(() => setError(""), []);

  const setCodeDigit = useCallback((index: number, value: string) => {
    setCode((current) => {
      const next = [...current];
      next[index] = value.replace(/\D/g, "").slice(0, 1);
      return next;
    });
    setError("");
  }, []);

  const clearCode = useCallback(() => {
    setCode(emptyCode());
  }, []);

  const sendResetCode = useCallback(async () => {
    if (loading) return;

    const normalizedEmail = email.trim().toLowerCase();

    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }

    if (!signIn) return;

    setLoading(true);
    setError("");

    try {
      // Always start from a clean attempt so an abandoned reset cannot leak its
      // status into this one.
      try {
        await signIn.reset();
      } catch {
        // Creating a new attempt below will replace any stale sign-in state.
      }

      const { error: createError } = await signIn.create({
        identifier: normalizedEmail,
      });

      if (createError) throw createError;

      const { error: sendError } =
        await signIn.resetPasswordEmailCode.sendCode();

      if (sendError) throw sendError;

      setEmail(normalizedEmail);
      setCode(emptyCode());
      setResendTimer(RESEND_SECONDS);
      setStage(2);
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "We couldn't send a reset code. Check the email address and try again.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }, [email, loading, signIn]);

  const verifyCode = useCallback(async () => {
    if (loading) return;

    const value = code.join("");

    if (!new RegExp(`^\\d{${CODE_LENGTH}}$`).test(value)) {
      setError(`Enter the ${CODE_LENGTH}-digit code from your email.`);
      return;
    }

    if (!signIn) return;

    setLoading(true);
    setError("");

    try {
      const { error: verifyError } =
        await signIn.resetPasswordEmailCode.verifyCode({ code: value });

      if (verifyError) throw verifyError;

      if (signIn.status !== "needs_new_password") {
        throw new Error(
          "That code is invalid or has expired. Request a new one.",
        );
      }

      setStage(3);
    } catch (err) {
      setCode(emptyCode());
      setError(
        getErrorMessage(
          err,
          "That code is invalid or has expired. Request a new one.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }, [code, loading, signIn]);

  const resendCode = useCallback(async () => {
    if (loading || resendTimer > 0 || !signIn) return;

    setLoading(true);
    setError("");

    try {
      const { error: sendError } =
        await signIn.resetPasswordEmailCode.sendCode();

      if (sendError) throw sendError;

      setCode(emptyCode());
      setResendTimer(RESEND_SECONDS);
      showToast(
        "success",
        "Code sent",
        "A new reset code is on its way to your email.",
      );
    } catch (err) {
      setError(
        getErrorMessage(err, "Couldn't resend the code. Please try again."),
      );
    } finally {
      setLoading(false);
    }
  }, [loading, resendTimer, signIn]);

  const submitNewPassword = useCallback(async () => {
    if (loading) return;

    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setError(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("The passwords don't match.");
      return;
    }

    if (!signIn) return;

    setLoading(true);
    setError("");

    try {
      const { error: submitError } =
        await signIn.resetPasswordEmailCode.submitPassword({
          password: newPassword,
          signOutOfOtherSessions: true,
        });

      if (submitError) throw submitError;

      if (signIn.status === "needs_second_factor") {
        setError(
          "Two-step verification is required. Sign in to finish securing your account.",
        );
        return;
      }

      if (signIn.status !== "complete") {
        throw new Error(
          "The password couldn't be updated. Please restart the reset flow.",
        );
      }

      // submitPassword creates a session. Activate it so the root navigator
      // switches from the auth stack straight to Home.
      try {
        await signIn.finalize();
      } catch {
        // The session may already be active; the authenticated app is shown
        // either way, so there is nothing else to clean up here.
      }

      showToast(
        "success",
        "Password updated",
        "You're now signed in with your new password.",
      );
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "The password couldn't be updated. Please try again.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }, [
    confirmPassword,
    loading,
    newPassword,
    signIn,
  ]);

  const changeEmail = useCallback(async () => {
    setStage(1);
    setCode(emptyCode());
    setNewPassword("");
    setConfirmPassword("");
    setError("");
    setResendTimer(RESEND_SECONDS);

    try {
      await signIn?.reset();
    } catch {
      // A failed cleanup should not trap the user on the code stage.
    }
  }, [signIn]);

  const goToSignIn = useCallback(() => {
    navigation.reset({ index: 0, routes: [{ name: "SignIn" }] });
  }, [navigation]);

  return {
    stage,
    email,
    setEmail,
    code,
    setCodeDigit,
    clearCode,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    resendTimer,
    loading,
    error,
    clearError,
    sendResetCode,
    verifyCode,
    resendCode,
    submitNewPassword,
    changeEmail,
    goToSignIn,
    navigation,
  };
}
