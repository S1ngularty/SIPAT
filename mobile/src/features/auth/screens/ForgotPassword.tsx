import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { ChevronLeft, Eye, EyeOff } from "lucide-react-native";
import { colors, radii, spacing } from "../../../theme";
import useForgotPassword from "../hooks/useForgotPassword";
import { useTranslation } from "../../../i18n";

const TOTAL_STAGES = 3;
const CODE_LENGTH = 6;
type PasswordFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  visible: boolean;
  onToggleVisibility: () => void;
  focused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  returnKeyType: "next" | "done";
  onSubmitEditing?: () => void;
  inputRef?: React.RefObject<TextInput | null>;
};

const PasswordField = ({
  label,
  value,
  onChangeText,
  placeholder,
  visible,
  onToggleVisibility,
  focused,
  onFocus,
  onBlur,
  returnKeyType,
  onSubmitEditing,
  inputRef,
}: PasswordFieldProps) => {
  const { t } = useTranslation();

  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={[styles.inputShell, focused && styles.inputShellFocused]}>
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          onFocus={onFocus}
          onBlur={onBlur}
          onSubmitEditing={onSubmitEditing}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType={returnKeyType}
          selectionColor={colors.green}
          style={styles.input}
        />
        <Pressable
          onPress={onToggleVisibility}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={
            visible
              ? t("auth.forgot.hidePassword")
              : t("auth.forgot.showPassword")
          }
          style={styles.eyeButton}
        >
          {visible ? (
            <EyeOff size={22} color={colors.textMuted} strokeWidth={1.8} />
          ) : (
            <Eye size={22} color={colors.textMuted} strokeWidth={1.8} />
          )}
        </Pressable>
      </View>
    </View>
  );
};

const ForgotPasswordScreen = () => {
  const {
    stage,
    email,
    setEmail,
    code,
    setCodeDigit,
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
    navigation,
  } = useForgotPassword();

  const { t } = useTranslation();

  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [focusedCodeIndex, setFocusedCodeIndex] = useState<number | null>(null);
  const [trackWidth, setTrackWidth] = useState(0);

  const codeRefs = useRef<(TextInput | null)[]>([]);
  const confirmRef = useRef<TextInput | null>(null);
  const progress = useSharedValue(1 / TOTAL_STAGES);

  useEffect(() => {
    progress.value = withTiming(stage / TOTAL_STAGES, { duration: 240 });
  }, [progress, stage]);

  useEffect(() => {
    if (stage !== 2) return;

    const timer = setTimeout(() => {
      codeRefs.current[0]?.focus();
    }, 220);

    return () => clearTimeout(timer);
  }, [stage]);

  const progressStyle = useAnimatedStyle(
    () => ({ width: trackWidth * progress.value }),
    [trackWidth],
  );

  const handleBack = () => {
    if (stage === 1) {
      navigation.goBack();
      return;
    }

    void changeEmail();
  };

  const handleCodeChange = (text: string, index: number) => {
    const cleaned = text.replace(/\D/g, "");

    if (!cleaned) {
      setCodeDigit(index, "");
      return;
    }

    if (cleaned.length > 1) {
      const digits = cleaned.slice(0, CODE_LENGTH - index);

      digits.split("").forEach((digit, offset) => {
        setCodeDigit(index + offset, digit);
      });

      const nextIndex = Math.min(index + digits.length, CODE_LENGTH - 1);
      codeRefs.current[nextIndex]?.focus();
      return;
    }

    setCodeDigit(index, cleaned);

    if (index < CODE_LENGTH - 1) {
      codeRefs.current[index + 1]?.focus();
    }
  };

  const handleCodeKeyPress = (
    event: { nativeEvent: { key: string } },
    index: number,
  ) => {
    if (event.nativeEvent.key !== "Backspace") return;
    if (code[index] || index === 0) return;

    const previousIndex = index - 1;
    setCodeDigit(previousIndex, "");
    codeRefs.current[previousIndex]?.focus();
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
      >
        <View style={styles.header}>
          <Pressable
            onPress={handleBack}
            style={styles.backButton}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t("common.back")}
          >
            <ChevronLeft size={26} color={colors.text} strokeWidth={2} />
          </Pressable>
          <Text style={styles.headerTitle}>{t("auth.forgot.header")}</Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={styles.progressTrack}
            onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
          >
            <Animated.View style={[styles.progressFill, progressStyle]} />
          </View>

          <Animated.View
            key={stage}
            entering={FadeIn.duration(180)}
            style={styles.stage}
          >
            {stage === 1 ? (
              <>
                <Text style={styles.title}>{t("auth.forgot.stage1Title")}</Text>
                <Text style={styles.subtitle}>
                  {t("auth.forgot.stage1Subtitle")}
                </Text>

                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>
                    {t("auth.forgot.emailLabel")}
                  </Text>
                  <View
                    style={[
                      styles.inputShell,
                      focusedField === "email" && styles.inputShellFocused,
                    ]}
                  >
                    <TextInput
                      value={email}
                      onChangeText={(value) => {
                        setEmail(value);
                        clearError();
                      }}
                      onFocus={() => setFocusedField("email")}
                      onBlur={() => setFocusedField(null)}
                      onSubmitEditing={() => void sendResetCode()}
                      placeholder={t("auth.forgot.emailPlaceholder")}
                      placeholderTextColor={colors.textMuted}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="email"
                      textContentType="emailAddress"
                      returnKeyType="send"
                      selectionColor={colors.green}
                      style={styles.input}
                    />
                  </View>
                </View>

                {error ? <Text style={styles.error}>{error}</Text> : null}

                <Pressable
                  onPress={() => void sendResetCode()}
                  disabled={loading}
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && styles.primaryButtonPressed,
                    loading && styles.primaryButtonDisabled,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={t("auth.forgot.sendCode")}
                >
                  {loading ? (
                    <ActivityIndicator color={colors.forest} size="small" />
                  ) : (
                    <Text style={styles.primaryButtonText}>
                      {t("auth.forgot.sendCode")}
                    </Text>
                  )}
                </Pressable>

              </>
            ) : null}

            {stage === 2 ? (
              <>
                <Text style={styles.title}>{t("auth.forgot.stage2Title")}</Text>
                <Text style={styles.subtitle}>
                  {t("auth.forgot.stage2Subtitle")}{" "}
                  <Text style={styles.emailText}>{email}</Text>.
                </Text>

                <View style={styles.codeRow}>
                  {code.map((digit, index) => (
                    <TextInput
                      key={index}
                      ref={(ref) => {
                        codeRefs.current[index] = ref;
                      }}
                      value={digit}
                      onChangeText={(text) => handleCodeChange(text, index)}
                      onKeyPress={(event) => handleCodeKeyPress(event, index)}
                      onFocus={() => setFocusedCodeIndex(index)}
                      onBlur={() => setFocusedCodeIndex(null)}
                      keyboardType="number-pad"
                      maxLength={CODE_LENGTH}
                      selectTextOnFocus
                      autoComplete={index === 0 ? "one-time-code" : "off"}
                      textContentType={index === 0 ? "oneTimeCode" : "none"}
                      selectionColor={colors.green}
                      style={[
                        styles.codeInput,
                        focusedCodeIndex === index && styles.codeInputFocused,
                        error ? styles.codeInputError : null,
                      ]}
                      accessibilityLabel={t("auth.forgot.digitA11y", {
                        index: index + 1,
                      })}
                    />
                  ))}
                </View>

                {error ? <Text style={styles.error}>{error}</Text> : null}

                <Pressable
                  onPress={() => void verifyCode()}
                  disabled={loading}
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && styles.primaryButtonPressed,
                    loading && styles.primaryButtonDisabled,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={t("auth.forgot.verifyCode")}
                >
                  {loading ? (
                    <ActivityIndicator color={colors.forest} size="small" />
                  ) : (
                    <Text style={styles.primaryButtonText}>
                      {t("auth.forgot.verifyCode")}
                    </Text>
                  )}
                </Pressable>

                <View style={styles.resendRow}>
                  <Text style={styles.resendText}>
                    {t("auth.forgot.noReceive")}
                  </Text>
                  {resendTimer > 0 ? (
                    <Text style={styles.resendMuted}>
                      {t("auth.forgot.resendIn", { seconds: resendTimer })}
                    </Text>
                  ) : (
                    <Pressable onPress={() => void resendCode()} hitSlop={8}>
                      <Text style={styles.footerLink}>
                        {t("auth.forgot.resend")}
                      </Text>
                    </Pressable>
                  )}
                </View>

                <Pressable
                  onPress={() => void changeEmail()}
                  style={styles.footerCenter}
                  hitSlop={8}
                >
                  <Text style={styles.footerText}>
                    {t("auth.forgot.wrongEmail")}{" "}
                    <Text style={styles.footerLink}>
                      {t("auth.forgot.changeEmail")}
                    </Text>
                  </Text>
                </Pressable>
              </>
            ) : null}

            {stage === 3 ? (
              <>
                <Text style={styles.title}>{t("auth.forgot.stage3Title")}</Text>
                <Text style={styles.subtitle}>
                  {t("auth.forgot.stage3Subtitle")}
                </Text>

                <PasswordField
                  label={t("auth.forgot.newPassword")}
                  value={newPassword}
                  onChangeText={(value) => {
                    setNewPassword(value);
                    clearError();
                  }}
                  placeholder={t("auth.forgot.newPasswordPlaceholder")}
                  visible={showPassword}
                  onToggleVisibility={() => setShowPassword(!showPassword)}
                  focused={focusedField === "newPassword"}
                  onFocus={() => setFocusedField("newPassword")}
                  onBlur={() => setFocusedField(null)}
                  returnKeyType="next"
                  onSubmitEditing={() => confirmRef.current?.focus()}
                />

                <PasswordField
                  label={t("auth.forgot.confirmPassword")}
                  value={confirmPassword}
                  onChangeText={(value) => {
                    setConfirmPassword(value);
                    clearError();
                  }}
                  placeholder={t("auth.forgot.confirmPlaceholder")}
                  visible={showConfirmPassword}
                  onToggleVisibility={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  focused={focusedField === "confirmPassword"}
                  onFocus={() => setFocusedField("confirmPassword")}
                  onBlur={() => setFocusedField(null)}
                  returnKeyType="done"
                  onSubmitEditing={() => void submitNewPassword()}
                  inputRef={confirmRef}
                />

                <Text style={styles.helper}>
                  {t("auth.forgot.helper", { count: 8 })}
                </Text>

                {error ? <Text style={styles.error}>{error}</Text> : null}

                <Pressable
                  onPress={() => void submitNewPassword()}
                  disabled={loading}
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && styles.primaryButtonPressed,
                    loading && styles.primaryButtonDisabled,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={t("auth.forgot.submit")}
                >
                  {loading ? (
                    <ActivityIndicator color={colors.forest} size="small" />
                  ) : (
                    <Text style={styles.primaryButtonText}>
                      {t("auth.forgot.submit")}
                    </Text>
                  )}
                </Pressable>
              </>
            ) : null}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  backButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: colors.text,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  progressTrack: {
    height: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
    overflow: "hidden",
  },
  progressFill: {
    height: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.green,
  },
  stage: {
    marginTop: spacing.xxl,
  },
  title: {
    fontSize: 30,
    fontWeight: "700",
    letterSpacing: -0.4,
    color: colors.text,
  },
  subtitle: {
    marginTop: spacing.md,
    marginBottom: spacing.xxl,
    fontSize: 18,
    lineHeight: 28,
    color: colors.textMuted,
  },
  emailText: {
    color: colors.text,
    fontWeight: "600",
  },
  field: {
    marginBottom: spacing.lg,
  },
  fieldLabel: {
    marginBottom: spacing.md,
    fontSize: 17,
    fontWeight: "600",
    color: colors.text,
  },
  inputShell: {
    flexDirection: "row",
    alignItems: "center",
    height: 64,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.md,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.lg,
  },
  inputShellFocused: {
    borderColor: colors.green,
  },
  input: {
    flex: 1,
    height: "100%",
    paddingVertical: 0,
    fontSize: 17,
    color: colors.text,
  },
  eyeButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    marginRight: -spacing.sm,
  },
  codeRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  codeInput: {
    flex: 1,
    height: 68,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
    textAlign: "center",
    fontSize: 27,
    fontWeight: "700",
    color: colors.text,
    paddingVertical: 0,
  },
  codeInputFocused: {
    borderColor: colors.green,
  },
  codeInputError: {
    borderColor: colors.danger,
  },
  error: {
    marginTop: -spacing.xs,
    marginBottom: spacing.lg,
    fontSize: 16,
    lineHeight: 24,
    color: colors.danger,
  },
  helper: {
    marginTop: spacing.sm,
    fontSize: 16,
    lineHeight: 24,
    color: colors.textMuted,
  },
  primaryButton: {
    minHeight: 66,
    marginTop: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonPressed: {
    opacity: 0.85,
  },
  primaryButtonDisabled: {
    opacity: 0.55,
  },
  primaryButtonText: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.white,
  },
  resendRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    marginTop: spacing.xl,
  },
  resendText: {
    fontSize: 16,
    color: colors.textMuted,
  },
  resendMuted: {
    fontSize: 16,
    color: colors.textMuted,
    fontWeight: "600",
  },
  footerCenter: {
    alignItems: "center",
    marginTop: spacing.lg,
  },
  footerText: {
    fontSize: 16,
    color: colors.textMuted,
  },
  footerLink: {
    fontSize: 17,
    fontWeight: "600",
    color: colors.green,
  },
});

export default ForgotPasswordScreen;
