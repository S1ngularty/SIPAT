
import React from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  User,
  Mail,
  Lock,
  Bell,
  Globe,
  Shield,
  HelpCircle,
  Info,
  LogOut,
  ChevronRight,
  MapPin,
  Phone,
  Sprout,
  RotateCcw,
  BookOpen,
  type LucideIcon,
} from "lucide-react-native";

import { colors, radii, spacing } from "../../../theme";
import useAccountSettings from "../hooks/useAccountSettings";
import useAccountSettingsTour from "../hooks/useAccountSettingsTour";
import { ACCOUNT_SETTINGS_TOUR_ID } from "../../../modules/tour-guide/tours/accountSettingsTour";
import useOnceTour from "../../../modules/tour-guide/hooks/useOnceTour";
import { useTranslation } from "../../../i18n";

interface SettingsItemProps {
  icon: LucideIcon;
  label: string;
  value?: string;
  onPress?: () => void;
  danger?: boolean;
  isLast?: boolean;
}

const SettingsItem: React.FC<SettingsItemProps> = ({
  icon: Icon,
  label,
  value,
  onPress,
  danger = false,
  isLast = false,
}) => {
  const iconColor = danger ? colors.danger : colors.forest;
  const labelColor = danger ? colors.danger : colors.text;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.item,
        !isLast && styles.itemBorder,
        pressed && onPress ? styles.itemPressed : null,
      ]}
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={label}
    >
      <View style={styles.itemIcon}>
        <Icon
          size={19}
          color={iconColor}
          strokeWidth={1.8}
        />
      </View>

      <Text style={[styles.itemLabel, { color: labelColor }]}>
        {label}
      </Text>

      {value ? (
        <Text style={styles.itemValue} numberOfLines={1}>
          {value}
        </Text>
      ) : null}

      {onPress && !danger ? (
        <ChevronRight
          size={17}
          color={colors.textMuted}
          strokeWidth={1.8}
        />
      ) : null}
    </Pressable>
  );
};

const AccountSettingsScreen: React.FC = () => {
  const {
    userEmail,
    userName,
    userInitial,
    userPhoneNumber,
    userFarmLocation,
    userPreferredCrops,
    isProfileLoading,
    isLoggingOut,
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
  } = useAccountSettings();

  const { t, language } = useTranslation();
  const {
    scrollRef,
    profileTarget,
    accountTarget,
    farmTarget,
    preferencesTarget,
    supportTarget,
    logoutTarget,
    startTour,
  } = useAccountSettingsTour();

  // First visit to Account walks the user through each section once.
  useOnceTour(ACCOUNT_SETTINGS_TOUR_ID, startTour);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{t("settings.title")}</Text>
          <Text style={styles.headerSubtitle}>
            {t("settings.subtitle")}
          </Text>
        </View>

        {/* Profile */}
        <View style={styles.profileCard} ref={profileTarget}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{userInitial}</Text>
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.profileName} numberOfLines={1}>
              {userName}
            </Text>

            <Text style={styles.profileEmail} numberOfLines={1}>
              {userEmail}
            </Text>

            {!isProfileLoading &&
            userFarmLocation !== t("common.notSet") ? (
              <View style={styles.profileLocationRow}>
                <MapPin
                  size={12}
                  color={colors.textMuted}
                  strokeWidth={1.8}
                />
                <Text style={styles.profileLocation} numberOfLines={1}>
                  {userFarmLocation}
                </Text>
              </View>
            ) : null}
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.editButton,
              pressed && styles.itemPressed,
            ]}
            onPress={handleEditProfile}
            accessibilityRole="button"
          >
            <Text style={styles.editButtonText}>{t("settings.edit")}</Text>
          </Pressable>
        </View>

        {/* Account */}
        <Text style={styles.sectionTitle}>{t("settings.accountSection")}</Text>
        <View style={styles.card} ref={accountTarget}>
          <SettingsItem
            icon={User}
            label={t("settings.editProfile")}
            onPress={handleEditProfile}
          />
          <SettingsItem
            icon={Mail}
            label={t("settings.email")}
            value={userEmail}
          />
          <SettingsItem
            icon={Lock}
            label={t("settings.changePassword")}
            onPress={handleChangePassword}
            isLast
          />
        </View>

        {/* Farm Profile */}
        <Text style={styles.sectionTitle}>{t("settings.farmSection")}</Text>
        <View style={styles.card} ref={farmTarget}>
          <SettingsItem
            icon={Phone}
            label={t("settings.phone")}
            value={isProfileLoading ? "…" : userPhoneNumber}
          />
          <SettingsItem
            icon={MapPin}
            label={t("settings.farmLocation")}
            value={isProfileLoading ? "…" : userFarmLocation}
          />
          <SettingsItem
            icon={Sprout}
            label={t("settings.preferredCrops")}
            value={isProfileLoading ? "…" : userPreferredCrops}
            isLast
          />
        </View>

        {/* Preferences */}
        <Text style={styles.sectionTitle}>
          {t("settings.preferencesSection")}
        </Text>
        <View style={styles.card} ref={preferencesTarget}>
          <SettingsItem
            icon={Bell}
            label={t("settings.notifications")}
            onPress={handleNotifications}
          />
          <SettingsItem
            icon={Globe}
            label={t("settings.language")}
            value={t(
              language === "tl" ? "common.tagalog" : "common.english",
            )}
            onPress={handleLanguage}
          />
          <SettingsItem
            icon={Shield}
            label={t("settings.privacy")}
            onPress={handlePrivacy}
            isLast
          />
        </View>

        {/* Support */}
        <Text style={styles.sectionTitle}>{t("settings.supportSection")}</Text>
        <View style={styles.card} ref={supportTarget}>
          <SettingsItem
            icon={RotateCcw}
            label={t("settings.replayTour")}
            onPress={handleReplayTour}
          />
          <SettingsItem
            icon={BookOpen}
            label={t("settings.howToUse")}
            onPress={handleHowToUse}
          />
          <SettingsItem
            icon={Info}
            label={t("settings.about")}
            value="v1.0.0"
            onPress={handleAbout}
            isLast
          />
        </View>

        {/* Logout */}
        <View style={styles.logoutCard} ref={logoutTarget}>
          <SettingsItem
            icon={LogOut}
            label={
              isLoggingOut
                ? t("settings.loggingOut")
                : t("settings.logout")
            }
            onPress={isLoggingOut ? undefined : handleLogout}
            danger
            isLast
          />

          {isLoggingOut ? (
            <ActivityIndicator
              color={colors.danger}
              size="small"
              style={styles.logoutLoader}
            />
          ) : null}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Sprout
            size={15}
            color={colors.textMuted}
            strokeWidth={1.6}
          />
          <Text style={styles.footerText}>
            {t("settings.footerTagline")}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxxl,
  },

  // Header
  header: {
    marginBottom: spacing.xl,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.text,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },

  // Profile
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.xxl,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    gap: spacing.md,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.forest,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: colors.white,
    fontSize: 20,
    fontWeight: "700",
  },
  profileInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  profileName: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  profileEmail: {
    fontSize: 12,
    color: colors.textMuted,
  },
  profileLocationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 3,
  },
  profileLocation: {
    flex: 1,
    fontSize: 11,
    color: colors.textMuted,
  },
  editButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  editButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.forest,
  },

  // Sections
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.textMuted,
    marginBottom: spacing.sm,
    marginLeft: 2,
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    marginBottom: spacing.xl,
    overflow: "hidden",
  },

  // Settings items
  item: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 58,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
  itemBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderStrong,
  },
  itemIcon: {
    width: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  itemLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
  },
  itemValue: {
    fontSize: 12,
    color: colors.textMuted,
    maxWidth: 125,
    textAlign: "right",
  },
  itemPressed: {
    opacity: 0.65,
  },

  // Logout
  logoutCard: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    marginBottom: spacing.xl,
    overflow: "hidden",
  },
  logoutLoader: {
    position: "absolute",
    right: spacing.md,
    top: 20,
  },

  // Footer
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  footerText: {
    fontSize: 12,
    color: colors.textMuted,
  },
});

export default AccountSettingsScreen;
