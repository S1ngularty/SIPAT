
import React from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  Pressable,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import {
  ChevronLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
} from "lucide-react-native";

import { useChangePassword } from "../hooks/useChangePassword";
import { colors, radii, spacing } from "../../../theme";
import { useTranslation } from "../../../i18n";

interface PasswordFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  visible: boolean;
  onToggleVisibility: () => void;
}

const PasswordField: React.FC<PasswordFieldProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  visible,
  onToggleVisibility,
}) => {
  const { t } = useTranslation();

  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>

      <View style={styles.inputRow}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
          selectionColor={colors.forest}
        />

        <Pressable
          onPress={onToggleVisibility}
          style={({ pressed }) => [
            styles.eyeButton,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            visible
              ? t("auth.signIn.hidePassword")
              : t("auth.signIn.showPassword")
          }
          hitSlop={8}
        >
          {visible ? (
            <EyeOff
              size={18}
              color={colors.textMuted}
              strokeWidth={1.8}
            />
          ) : (
            <Eye
              size={18}
              color={colors.textMuted}
              strokeWidth={1.8}
            />
          )}
        </Pressable>
      </View>
    </View>
  );
};

const ChangePasswordScreen: React.FC = () => {
  const { t } = useTranslation();
  const {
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
    passwordEnabled,
  } = useChangePassword();

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={t("password.goBack")}
          hitSlop={8}
        >
          <ChevronLeft
            size={22}
            color={colors.text}
            strokeWidth={2}
          />
        </Pressable>

        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>{t("password.title")}</Text>
          <Text style={styles.headerSubtitle}>
            {t("password.subtitle")}
          </Text>
        </View>
      </View>

      {!user ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.forest} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Security Information */}
          <Animated.View entering={FadeInDown.duration(400)}>
            <View style={styles.heroCard}>
              <View style={styles.heroIcon}>
                <ShieldCheck
                  size={25}
                  color={colors.forest}
                  strokeWidth={1.8}
                />
              </View>

              <View style={styles.heroContent}>
                <Text style={styles.heroTitle}>
                  {t("password.heroTitle")}
                </Text>

                <Text style={styles.heroText}>
                  {t("password.heroText")}
                </Text>
              </View>
            </View>
          </Animated.View>

          {/* Password Form */}
          {passwordEnabled ? (
            <Animated.View
              entering={FadeInDown.delay(100).duration(400)}
            >
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  {t("password.sectionUpdate")}
                </Text>

                <View style={styles.card}>
                  <PasswordField
                    label={t("password.current")}
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    placeholder={t("password.currentPlaceholder")}
                    visible={showPasswords}
                    onToggleVisibility={toggleShowPasswords}
                  />

                  <View style={styles.divider} />

                  <PasswordField
                    label={t("password.new")}
                    value={newPassword}
                    onChangeText={setNewPassword}
                    placeholder={t("password.newPlaceholder")}
                    visible={showPasswords}
                    onToggleVisibility={toggleShowPasswords}
                  />

                  <PasswordField
                    label={t("password.confirm")}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder={t("password.confirmPlaceholder")}
                    visible={showPasswords}
                    onToggleVisibility={toggleShowPasswords}
                  />

                  {/* Password Tip */}
                  <View style={styles.tipRow}>
                    <Lock
                      size={15}
                      color={colors.forest}
                      strokeWidth={1.8}
                    />

                    <Text style={styles.tipText}>
                      {t("password.tip")}
                    </Text>
                  </View>
                </View>
              </View>
            </Animated.View>
          ) : (
            /* Social Login Notice */
            <Animated.View
              entering={FadeInDown.delay(100).duration(400)}
            >
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  {t("password.sectionSecurity")}
                </Text>

                <View style={styles.noticeCard}>
                  <View style={styles.noticeIcon}>
                    <KeyRound
                      size={20}
                      color={colors.forest}
                      strokeWidth={1.8}
                    />
                  </View>

                  <View style={styles.noticeContent}>
                    <Text style={styles.noticeTitle}>
                      {t("password.noPasswordTitle")}
                    </Text>

                    <Text style={styles.noticeText}>
                      {t("password.noPasswordBody")}
                    </Text>
                  </View>
                </View>
              </View>
            </Animated.View>
          )}

          {/* Save Changes */}
          {passwordEnabled ? (
            <Animated.View
              entering={FadeInDown.delay(180).duration(400)}
            >
              <Pressable
                onPress={submit}
                disabled={isSaving}
                accessibilityRole="button"
                accessibilityLabel={t("password.updateButton")}
                style={({ pressed }) => [
                  styles.saveButton,
                  isSaving && styles.saveButtonDisabled,
                  pressed && !isSaving && styles.saveButtonPressed,
                ]}
              >
                {isSaving ? (
                  <ActivityIndicator color={colors.white} />
                ) : (
                  <Text style={styles.saveButtonText}>
                    {t("password.updateButton")}
                  </Text>
                )}
              </Pressable>
            </Animated.View>
          ) : null}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  // Main layout
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },

  backButton: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: "center",
    justifyContent: "center",
  },

  headerText: {
    flex: 1,
  },

  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
    letterSpacing: -0.4,
  },

  headerSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },

  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxxl,
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  // Security information
  heroCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    backgroundColor: "#F5F9F3",
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: spacing.md,
    marginBottom: spacing.xl,
  },

  heroIcon: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },

  heroContent: {
    flex: 1,
    gap: spacing.xs,
  },

  heroTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },

  heroText: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 18,
  },

  // Sections
  section: {
    marginBottom: spacing.xl,
  },

  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.textMuted,
    marginBottom: spacing.sm,
    marginLeft: 2,
    letterSpacing: 0.7,
  },

  card: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: spacing.md,
    gap: spacing.md,
  },

  // Password fields
  field: {
    gap: spacing.xs,
  },

  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textMuted,
  },

  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.md,
    backgroundColor: colors.white,
  },

  input: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 14,
    color: colors.text,
  },

  eyeButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderStrong,
  },

  // Password tip
  tipRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },

  tipText: {
    flex: 1,
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 18,
  },

  // Social login notice
  noticeCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: spacing.md,
  },

  noticeIcon: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    backgroundColor: "#F5F9F3",
    alignItems: "center",
    justifyContent: "center",
  },

  noticeContent: {
    flex: 1,
    gap: spacing.xs,
  },

  noticeTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },

  noticeText: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 18,
  },

  // Save button
  saveButton: {
    height: 50,
    borderRadius: radii.md,
    backgroundColor: colors.forest,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.xs,
  },

  saveButtonDisabled: {
    opacity: 0.6,
  },

  saveButtonPressed: {
    opacity: 0.8,
  },

  saveButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.white,
  },

  pressed: {
    opacity: 0.7,
  },
});

export default ChangePasswordScreen;
