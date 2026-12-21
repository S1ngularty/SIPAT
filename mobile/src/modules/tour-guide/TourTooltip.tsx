import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { TooltipRenderProps } from "guideway";

import { colors, radii, spacing } from "../../theme";
import { translate, translations, useTranslation, type TranslationKey } from "../../i18n";

/**
 * Resolves a step's title/body. Tour definitions store translation keys in
 * `title`/`body`; plain strings are still rendered as-is.
 */
const resolveCopy = (
  language: ReturnType<typeof useTranslation>["language"],
  value: string | undefined,
): string | undefined => {
  if (!value) return undefined;
  if (!(value in translations)) return value;
  return translate(language, value as TranslationKey);
};

/**
 * Custom tooltip used by every tour. Rendering through `useTranslation` keeps
 * the copy in sync with the active language (Tagalog by default), both between
 * steps and when the user switches language while a tour is open.
 */
const TourTooltip: React.FC<TooltipRenderProps> = ({
  step,
  stepIndex,
  totalSteps,
  isFirst,
  isLast,
  next,
  back,
  skip,
}) => {
  const { language, t } = useTranslation();
  const title = resolveCopy(language, step.title);
  const rawBody = step.body;
  const body =
    typeof rawBody === "string" ? resolveCopy(language, rawBody) : rawBody;
  const progressLabel = t("tour.progress", {
    current: stepIndex + 1,
    total: totalSteps,
  });

  return (
    <View style={styles.card} accessibilityRole="alert">
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {typeof body === "string" ? (
        <Text style={styles.body}>{body}</Text>
      ) : (
        body ?? null
      )}

      <View style={styles.footer}>
        <Pressable
          onPress={skip}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t("tour.skip")}
          style={({ pressed }) => [pressed && styles.pressed]}
        >
          <Text style={styles.skipText}>{t("tour.skip")}</Text>
        </Pressable>

        <Text
          style={styles.counter}
          accessibilityLabel={progressLabel}
          accessibilityRole="text"
        >
          {stepIndex + 1} / {totalSteps}
        </Text>

        {!isFirst ? (
          <Pressable
            onPress={back}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t("tour.back")}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.backText}>{t("tour.back")}</Text>
          </Pressable>
        ) : null}

        <Pressable
          onPress={next}
          accessibilityRole="button"
          accessibilityLabel={isLast ? t("tour.done") : t("tour.next")}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.primaryText}>
            {isLast ? t("tour.done") : t("tour.next")}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    padding: spacing.lg,
    shadowColor: "#000000",
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.forest,
    marginBottom: 6,
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.lg,
    gap: spacing.md,
  },
  skipText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textMuted,
  },
  counter: {
    flex: 1,
    textAlign: "right",
    fontSize: 12,
    fontWeight: "600",
    color: colors.textMuted,
  },
  backButton: {
    height: 36,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  backText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.forest,
  },
  primaryButton: {
    height: 36,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.sm,
    backgroundColor: colors.green,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.white,
  },
  pressed: {
    opacity: 0.65,
  },
});

export default TourTooltip;
