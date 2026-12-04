import React from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Check, ChevronLeft, Globe } from "lucide-react-native";

import { colors, radii, spacing } from "../../../theme";
import { useTranslation } from "../../../i18n";
import type { Language } from "../../../i18n/types";
import type { UserStackParamList } from "../../../navigations/UserNavigation";

const OPTIONS: readonly Language[] = ["tl", "en"];

export default function LanguageSettingsScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<UserStackParamList>>();
  const { t, language, setLanguage } = useTranslation();

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel={t("common.back")}
          hitSlop={12}
          style={styles.backButton}
        >
          <ChevronLeft size={22} color={colors.text} strokeWidth={1.8} />
        </Pressable>

        <View style={styles.headerText}>
          <Text style={styles.title}>{t("language.title")}</Text>
          <Text style={styles.subtitle}>{t("language.subtitle")}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Globe size={22} color={colors.green} strokeWidth={1.8} />
          </View>
          <Text style={styles.heroTitle}>{t("language.subtitle")}</Text>
          <Text style={styles.heroBody}>{t("language.note")}</Text>
        </View>

        <View style={styles.options} accessibilityRole="radiogroup">
          {OPTIONS.map((option) => {
            const isActive = option === language;

            return (
              <Pressable
                key={option}
                onPress={() => setLanguage(option)}
                accessibilityRole="radio"
                accessibilityState={{ selected: isActive }}
                accessibilityLabel={t(
                  option === "tl" ? "common.tagalog" : "common.english",
                )}
                style={({ pressed }) => [
                  styles.option,
                  isActive && styles.optionActive,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.optionBody}>
                  <Text
                    style={[
                      styles.optionTitle,
                      isActive && styles.optionTitleActive,
                    ]}
                  >
                    {t(option === "tl" ? "common.tagalog" : "common.english")}
                  </Text>
                  <Text style={styles.optionDescription}>
                    {t(
                      option === "tl"
                        ? "language.tagalogDescription"
                        : "language.englishDescription",
                    )}
                  </Text>
                </View>

                <View
                  style={[
                    styles.check,
                    isActive && styles.checkActive,
                  ]}
                >
                  {isActive ? (
                    <Check
                      size={14}
                      color={colors.white}
                      strokeWidth={3}
                    />
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.note}>{t("language.note")}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceMuted,
    marginTop: 2,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
  },
  subtitle: {
    marginTop: 2,
    fontSize: 13,
    color: colors.textMuted,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  hero: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  heroTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  heroBody: {
    marginTop: spacing.xs,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
  },
  options: {
    gap: spacing.md,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
  },
  optionActive: {
    borderColor: colors.green,
    backgroundColor: "#F4F8EF",
  },
  pressed: {
    opacity: 0.85,
  },
  optionBody: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  optionTitleActive: {
    color: colors.forest,
  },
  optionDescription: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
  check: {
    width: 24,
    height: 24,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  checkActive: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  note: {
    marginTop: spacing.xl,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textMuted,
    textAlign: "center",
  },
});
