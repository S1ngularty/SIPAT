import { useCallback, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { useUser } from "@clerk/expo";
import showToast from "../../../helper/toast";
import { useTranslation } from "../../../i18n";

/** Clerk's default minimum password length. */
export const MIN_PASSWORD_LENGTH = 8;

/**
 * Changes the signed-in user's password through Clerk. Passwords never touch
 * the SIPAT API or database — Clerk owns credentials.
 */
export const useChangePassword = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { user } = useUser();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);

  const toggleShowPasswords = useCallback(
    () => setShowPasswords((current) => !current),
    [],
  );

  const submit = useCallback(async () => {
    if (!user) {
      showToast(
        "error",
        t("password.notSignedInTitle"),
        t("password.notSignedInBody"),
      );
      return;
    }

    if (!currentPassword) {
      showToast(
        "error",
        t("password.currentRequiredTitle"),
        t("password.currentRequiredBody"),
      );
      return;
    }

    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      showToast(
        "error",
        t("password.tooShortTitle"),
        t("password.tooShortBody", { count: MIN_PASSWORD_LENGTH }),
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast(
        "error",
        t("password.mismatchTitle"),
        t("password.mismatchBody"),
      );
      return;
    }

    if (newPassword === currentPassword) {
      showToast(
        "error",
        t("password.sameTitle"),
        t("password.sameBody"),
      );
      return;
    }

    setIsSaving(true);

    try {
      await user.updatePassword({
        currentPassword,
        newPassword,
        signOutOfOtherSessions: false,
      });

      showToast(
        "success",
        t("password.updatedTitle"),
        t("password.updatedBody"),
      );
      navigation.goBack();
    } catch (err: any) {
      // Clerk returns a structured `errors` array; surface the friendly text.
      const message =
        err?.errors?.[0]?.longMessage ??
        err?.errors?.[0]?.message ??
        err?.message ??
        t("password.checkCurrentBody");

      showToast("error", t("password.changeFailedTitle"), message);
    } finally {
      setIsSaving(false);
    }
  }, [user, currentPassword, newPassword, confirmPassword, navigation, t]);

  return {
    user,
    currentPassword,
    setCurrentPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    showPasswords,
    toggleShowPasswords,
    submit,
    isSaving,
    navigation,
    passwordEnabled: user?.passwordEnabled ?? true,
  };
};
