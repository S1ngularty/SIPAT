
import React from "react";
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
  ChevronRight,
} from "lucide-react-native";

import useSignUpHook from "../hooks/useSignUp";
import { useTranslation } from "../../../i18n";
import {
  colors,
  spacing,
  radii,
  typography,
  screenPadding,
} from "../../../theme";

const SignUpScreen = () => {
  const {
    credentials,
    loading,
    handleSignUp,
    handleInput,
    navigation,
  } = useSignUpHook();

  const { t } = useTranslation();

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
          {/* Main Content */}
          <View style={styles.content}>

            {/* Header */}
            <View style={styles.header}>
              <View style={styles.logoContainer}>
                <Image
                  source={require("../../../../assets/splash-logo.png")}
                  style={styles.logo}
                  resizeMode="contain"
                />
              </View>

              <Text style={styles.title}>
                {t("auth.signUp.title")}
              </Text>

              <Text style={styles.subtitle}>
                {t("auth.signUp.subtitle")}
              </Text>
            </View>

            {/* Sign Up Form */}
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
                    placeholder={t("auth.signUp.passwordPlaceholder")}
                    placeholderTextColor={colors.textMuted}
                    value={credentials.password}
                    onChangeText={(value) =>
                      handleInput("password", value)
                    }
                    secureTextEntry
                    autoComplete="new-password"
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="done"
                    onSubmitEditing={handleSignUp}
                  />
                </View>
              </View>

              {/* Sign Up Button */}
              <Pressable
                onPress={handleSignUp}
                disabled={loading}
                style={({ pressed }) => [
                  styles.signUpButton,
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
                    <Text style={styles.signUpButtonText}>
                      {t("auth.signUp.submit")}
                    </Text>

                    <ChevronRight
                      size={20}
                      color={colors.white}
                      strokeWidth={2}
                    />
                  </>
                )}
              </Pressable>

              {/* Sign In */}
              <View style={styles.signInContainer}>
                <Text style={styles.signInText}>
                  {t("auth.signUp.haveAccount")}
                </Text>

                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate("SignIn" as never)
                  }
                  activeOpacity={0.7}
                >
                  <Text style={styles.signInLink}>
                    {t("auth.signUp.signIn")}
                  </Text>
                </TouchableOpacity>
              </View>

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
    paddingVertical: spacing.xl,
  },

  // Main Content
 content: {
  flex: 1,
  width: "100%",
  justifyContent: "center",
  paddingBottom: 90, // shifts the content upward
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

  // Sign Up Button
  signUpButton: {
    minHeight: 56,
    backgroundColor: colors.lime,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },

  signUpButtonText: {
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

  // Sign In
  signInContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.xxl,
    gap: spacing.xs,
  },

  signInText: {
    ...typography.body,
    color: colors.textMuted,
  },

  signInLink: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.green,
    paddingVertical: spacing.xs,
  },

  // Footer
  footer: {
    alignItems: "center",
    paddingTop: spacing.xl,
  },

  footerText: {
    ...typography.caption,
    color: colors.textMuted,
  },
});

export default SignUpScreen;
