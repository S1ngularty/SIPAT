import React, { useState, useRef, useEffect } from "react";
import { useAuth, useSignUp } from "@clerk/expo";
import { useNavigation } from "@react-navigation/native";
import showToast from "../../../helper/toast";
import { client } from "../../../api/apiClient";
import { AuthNavigationProp } from "../../scan/types/navigationTypes";
import { useSignUpContext } from "../context/SignUpContext";
import { useOnboard } from "../../onboard/context/OnboardContext";
import type { UserProfile } from "../../profile/profileTypes";
import { useTranslation } from "../../../i18n";

interface UserCredentials {
  first_name: string;
  last_name: string;
  role: "user";
  username?: string;
  email: string;
  password: string;
}

export default function () {
  const { signUp } = useSignUp();
  const { getToken } = useAuth();
  const { setHasSeenOnboardRegistration } = useOnboard();
  const navigation = useNavigation<AuthNavigationProp>();
  const { t } = useTranslation();

  const [loading, setLoading] = useState(false);
  // const [credentials, setCredentials] = useState<UserCredentials>({
  //   first_name: "",
  //   last_name: "",
  //   role: "user",
  //   username: "",
  //   email: "",
  //   password: "",
  // });

  const { credentials, setCredentials } = useSignUpContext();
  const [verificationCode, setVerificationCode] = useState("");
  const [verificationStatus, setverificationStatus] = useState(false);
  const [error, setError] = useState("");

  const handleSignUp = async () => {
    if (
      // !credentials.first_name.trim() ||
      // !credentials.last_name.trim() ||
      !credentials.email ||
      !credentials.password
    ) {
      showToast(
        "error",
        t("auth.signUp.errorTitle"),
        t("auth.signIn.emptyFields"),
      );
      return;
    }

    if (!signUp) return;

    setLoading(true);

    try {
      const { error } = await signUp.create({
        emailAddress: credentials.email,
        password: credentials.password,
      });

      if (error) throw new Error(error.message);

      if (signUp.unverifiedFields.includes("email_address")) {
        const { error: codeError } = await signUp.verifications.sendEmailCode();

        if (codeError) {
          console.error("Verification error:", codeError);
          showToast(
            "error",
            t("auth.signUp.verificationTitle"),
            t("auth.signUp.sendFailed"),
          );

          return;
        }
      }

      showToast(
        "success",
        t("auth.signUp.verificationTitle"),
        t("auth.signUp.codeSent"),
      );
      navigation.navigate("VerifyEmail");
    } catch (error) {
      console.error("Sign up error:", error);
      showToast(
        "error",
        t("auth.signUp.createFailedTitle"),
        error instanceof Error
          ? error.message
          : t("auth.signUp.genericError"),
      );
      return;
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmail = async () => {
    if (!signUp) return;
    if (!verificationCode) return;
    setLoading(true);

    try {
      const attemptVerification = await signUp.verifications.verifyEmailCode({
        code: verificationCode,
      });
      if (attemptVerification.error)
        throw new Error(attemptVerification.error.message);

      if (signUp.status === "complete") {
        const { error: finalizeError } = await signUp.finalize();

        if (finalizeError) throw finalizeError;

        // A new account starts the registration onboarding as unseen. Set it
        // before the profile request so the navigator never flashes the app
        // shell while the document is being created.
        setHasSeenOnboardRegistration(false);

        // The session is active now, so the request can carry a bearer token
        // and the backend can bind the record to the Clerk user.
        const profile = await storePersonalInfo();

        // Trust the persisted value when it exists. Accounts created before
        // the flag existed come back `undefined` and are treated as seen.
        if (profile) {
          setHasSeenOnboardRegistration(
            profile.isSeenRegistrationBoard ?? true,
          );
        }

        setverificationStatus(true);
      }
    } catch (error) {
      console.error("email verification error:", error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Persist the non-sensitive parts of the profile in our API/database.
   * The password never leaves Clerk and is deliberately not part of the body.
   */
  const storePersonalInfo = async (): Promise<UserProfile | null> => {
    try {
      const fullName = [credentials.first_name, credentials.last_name]
        .filter((part) => part.trim().length > 0)
        .map((part) => part.trim())
        .join(" ");

      const token = await getToken();

      const result = await client.request<UserProfile>(
        "/api/v1/signup",
        {
          method: "POST",
          body: JSON.stringify({
            email: credentials.email,
            role: credentials.role,
            ...(fullName ? { name: fullName } : {}),
          }),
        },
        { token },
      );

      return result.result;
    } catch (error) {
      console.log("[sign up sync error] ", error);
      // setError(error);
      return null;
    }
  };

  const handleResendCode = async () => {
    if (!signUp) return;
    setLoading(true);
    try {
      await signUp.verifications.sendEmailCode();
      console.log("New verification code sent!");
    } catch (error) {
      console.log("Failed to send verification code, Please try again.");
      console.error("Resend code error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInput = (fieldName: string, value: unknown): void => {
    setCredentials((prev) => ({ ...prev, [fieldName]: value }));
  };

  return {
    credentials,
    loading,
    navigation,
    verificationCode,
    verificationStatus,
    setCredentials,
    handleSignUp,
    setVerificationCode,
    handleVerifyEmail,
    handleResendCode,
    handleInput,
  };
}
