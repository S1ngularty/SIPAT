import { useState } from "react";
import { Alert } from "react-native";
import { useAuth, useUser } from "@clerk/expo";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import showToast from "../../../helper/toast";
import { useProfile } from "./useProfile";
import {
  formatFarmLocation,
  formatPreferredCrops,
} from "../profileTypes";
import type { UserStackParamList } from "../../../navigations/UserNavigation";
import type { TabParamList } from "../../../navigations/HomeTabNavigation";
import { resetTourSeen } from "../../../modules/tour-guide/hooks/useOnceTour";
import { useTranslation } from "../../../i18n";

export default function useAccountSettings() {
  const { signOut } = useAuth();
  const { user } = useUser();
  const navigation = useNavigation();
  const { t, language } = useTranslation();

  const { profile, isLoading: isProfileLoading } = useProfile();

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Prefer the profile stored in our API; Clerk is the fallback while the
  // request is in flight or if the record is missing.
  const userEmail =
    profile?.email ?? user?.primaryEmailAddress?.emailAddress ?? "—";

  const userName =
    profile?.name?.trim() ||
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    user?.username ||
    t("common.guest");

  const userInitial = (userName[0] ?? "?").toUpperCase();

  const userPhoneNumber = profile?.phoneNumber?.trim() || t("common.notSet");
  const userFarmLocation = formatFarmLocation(profile?.farmLocation, language);
  const userPreferredCrops = formatPreferredCrops(
    profile?.preferredCrops,
    language,
  );

  const handleLogout = () => {
    Alert.alert(t("settings.logoutTitle"), t("settings.logoutBody"), [
      { text: t("settings.cancel"), style: "cancel" },
      {
        text: t("settings.logout"),
        style: "destructive",
        onPress: performLogout,
      },
    ]);
  };

  const performLogout = async () => {
    try {
      setIsLoggingOut(true);
      await signOut();
      // Clerk will automatically redirect to the sign-in flow
      // If you have manual navigation, uncomment below:
      // navigation.reset({ index: 0, routes: [{ name: "SignIn" }] });
    } catch (error) {
      console.error("Logout error:", error);
      showToast(
        "error",
        t("changePw.failedTitle"),
        t("changePw.failedBody"),
      );
      setIsLoggingOut(false);
    }
  };

  const handleEditProfile = () => {
    navigation
      .getParent<NativeStackNavigationProp<UserStackParamList>>()
      ?.navigate("EditProfile");
  };

  const handleChangePassword = () => {
    navigation
      .getParent<NativeStackNavigationProp<UserStackParamList>>()
      ?.navigate("ChangePassword");
  };

  const handleLanguage = () => {
    navigation
      .getParent<NativeStackNavigationProp<UserStackParamList>>()
      ?.navigate("Language");
  };

  const handleNotifications = () => {
    showToast(
      "info",
      t("settings.comingSoonTitle"),
      t("settings.notificationsSoon"),
    );
  };

  const handlePrivacy = () => {
    showToast(
      "info",
      t("settings.comingSoonTitle"),
      t("settings.privacySoon"),
    );
  };

  const handleHelp = () => {
    showToast("info", t("settings.comingSoonTitle"), t("settings.helpSoon"));
  };

  /**
   * Re-enables the guided tours and returns to Home so the home tour starts
   * again on focus (the account tour replays on the next visit too).
   */
  const handleReplayTour = async () => {
    await resetTourSeen();
    (navigation as unknown as BottomTabNavigationProp<TabParamList>).navigate(
      "Home",
    );
  };

  const handleHowToUse = () => {
    navigation
      .getParent<NativeStackNavigationProp<UserStackParamList>>()
      ?.navigate("HowToUse");
  };

  const handleAbout = () => {
    navigation
      .getParent<NativeStackNavigationProp<UserStackParamList>>()
      ?.navigate("About");
  };

  return {
    // User data
    userEmail,
    userName,
    userInitial,
    userPhoneNumber,
    userFarmLocation,
    userPreferredCrops,
    isProfileLoading,

    // State
    isLoggingOut,

    // Handlers
    handleLogout,
    handleEditProfile,
    handleChangePassword,
    handleNotifications,
    handleLanguage,
    handlePrivacy,
    handleReplayTour,
    handleHowToUse,
    handleHelp,
    handleAbout,
  };
}
