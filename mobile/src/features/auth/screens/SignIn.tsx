
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  Image,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ChevronRight,
} from "lucide-react-native";

import SignInHook from "../hooks/useSingnIn";
import { useTranslation } from "../../../i18n";
import {
  colors,
  spacing,
  radii,
  typography,
  screenPadding,
} from "../../../theme";

const SignInScreen = () => {
  const {
    credentials,
    loading,
    error,
    handleInput,
    handleSignIn,
    navigation,
  } = SignInHook();

  const { t } = useTranslation();

  const [showPassword, setShowPassword] = useState(false);

  const handleSignInPress = async () => {
    await handleSignIn();
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Image
                source={require("../../../../assets/splash-logo.png")}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>

            <Text style={styles.title}>{t("auth.signIn.title")}</Text>
            <Text style={styles.subtitle}>
              {t("auth.signIn.subtitle")}
            </Text>
          </View>

          {/* Sign In Form */}
          <View style={styles.form}>

            {/* Email */}
            <View style={styles.fieldContainer}>
              <Text style={styles.inputLabel}>
                {t("auth.signIn.emailLabel")}
              </Text>

              <View style={styles.inputContainer}>
                <Mail
                  size={20}
                  color={colors.textMuted}
                  strokeWidth={1.7}
                />

                <TextInput
                  style={styles.input}
                  placeholder={t("auth.signIn.emailPlaceholder")}
                  placeholderTextColor={colors.textMuted}
                  value={credentials.email}
                  onChangeText={(value) =>
                    handleInput("email", value)
                  }
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  autoCorrect={false}
                  returnKeyType="next"
                />
              </View>
            </View>

            {/* Password */}
            <View style={styles.fieldContainer}>
              <Text style={styles.inputLabel}>
                {t("auth.signIn.passwordLabel")}
              </Text>

              <View style={styles.inputContainer}>
                <Lock
                  size={20}
                  color={colors.textMuted}
                  strokeWidth={1.7}
                />

                <TextInput
                  style={styles.input}
                  placeholder={t("auth.signIn.passwordPlaceholder")}
                  placeholderTextColor={colors.textMuted}
                  value={credentials.password}
                  onChangeText={(value) =>
                    handleInput("password", value)
                  }
                  secureTextEntry={!showPassword}
                  autoComplete="current-password"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="done"
                  onSubmitEditing={handleSignInPress}
                />

                <TouchableOpacity
                  onPress={() =>
                    setShowPassword(!showPassword)
                  }
                  style={styles.eyeButton}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showPassword
                      ? t("auth.signIn.hidePassword")
                      : t("auth.signIn.showPassword")
                  }
                >
                  {showPassword ? (
                    <EyeOff
                      size={20}
                      color={colors.textMuted}
                    />
                  ) : (
                    <Eye
                      size={20}
                      color={colors.textMuted}
                    />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Error Message */}
            {error ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>
                  {error}
                </Text>
              </View>
            ) : null}

            {/* Forgot Password */}
            <TouchableOpacity
              style={styles.forgotPasswordButton}
              onPress={() =>
                navigation.navigate("ForgotPassword" as never)
              }
              activeOpacity={0.7}
            >
              <Text style={styles.forgotPasswordText}>
                {t("auth.signIn.forgot")}
              </Text>
            </TouchableOpacity>

            {/* Sign In Button */}
            <Pressable
              onPress={handleSignInPress}
              disabled={loading}
              style={({ pressed }) => [
                styles.signInButton,
                loading && styles.buttonDisabled,
                pressed && !loading && styles.buttonPressed,
              ]}
            >
              {loading ? (
                <ActivityIndicator
                  color={colors.white}
                  size="small"
                />
              ) : (
                <>
                  <Text style={styles.signInButtonText}>
                    {t("auth.signIn.submit")}
                  </Text>
                  <ChevronRight
                    size={20}
                    color={colors.white}
                    strokeWidth={2}
                  />
                </>
              )}
            </Pressable>

            {/* Sign Up */}
            <View style={styles.signUpContainer}>
              <Text style={styles.signUpText}>
                {t("auth.signIn.noAccount")}
              </Text>

              <TouchableOpacity
                onPress={() =>
                  navigation.navigate("SignUp" as never)
                }
                activeOpacity={0.7}
              >
                <Text style={styles.signUpLink}>
                  {t("auth.signIn.signUp")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              {t("auth.signIn.footer")}
            </Text>
          </View>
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

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: screenPadding,
    paddingTop:105,
    paddingBottom: spacing.xl,
  },

  // Header
  header: {
    alignItems: "center",
    marginBottom: spacing.xxxl,
  },

  logoContainer: {
    width: 76,
    height: 76,
    backgroundColor: colors.lime,
    borderRadius: radii.lg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xl,
  },

  logo: {
    width: 54,
    height: 54,
  },

  title: {
    ...typography.screenTitle,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  subtitle: {
    ...typography.body,
    color: colors.textMuted,
  },

  // Form
  form: {
    width: "100%",
  },

  fieldContainer: {
    marginBottom: spacing.lg,
  },

  inputLabel: {
    ...typography.cardTitle,
    color: colors.text,
    marginBottom: spacing.sm,
  },

  inputContainer: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },

  input: {
    flex: 1,
    minHeight: 54,
    fontSize: 16,
    color: colors.text,
    paddingVertical: spacing.sm,
  },

  eyeButton: {
    padding: spacing.sm,
    marginRight: -spacing.sm,
  },

  // Error
  errorContainer: {
    backgroundColor: "#FFF5F5",
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radii.sm,
    padding: spacing.md,
    marginBottom: spacing.md,
  },

  errorText: {
    fontSize: 14,
    color: colors.danger,
    textAlign: "center",
  },

  // Forgot Password
  forgotPasswordButton: {
    alignSelf: "flex-end",
    paddingVertical: spacing.sm,
    marginBottom: spacing.lg,
  },

  forgotPasswordText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.green,
  },

  // Sign In Button
  signInButton: {
    minHeight: 56,
    backgroundColor: colors.lime,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },

  signInButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.white,
  },

  buttonDisabled: {
    opacity: 0.6,
  },

  buttonPressed: {
    opacity: 0.85,
  },

  // Sign Up
  signUpContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.xxl,
    gap: spacing.xs,
  },

  signUpText: {
    ...typography.body,
    color: colors.textMuted,
  },

  signUpLink: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.green,
    paddingVertical: spacing.xs,
  },

  // Footer
  footer: {
    marginTop: "auto",
    paddingTop: spacing.xxxl,
    alignItems: "center",
  },

  footerText: {
    ...typography.caption,
    color: colors.textMuted,
  },
});

export default SignInScreen;
