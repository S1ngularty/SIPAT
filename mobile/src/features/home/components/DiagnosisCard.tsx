
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
} from "react-native";
import { ChevronRight } from "lucide-react-native";
import { colors, radii, spacing } from "../../../theme";
import type { VideoListItem } from "../../diagnosis/diagnosisTypes";
import {
  formatRelativeTime,
  getDiagnosisSubtitle,
  getDiagnosisTitle,
  getStatusTone,
  getTopFinding,
  isProcessing,
  type StatusTone,
} from "../utils/diagnosis";
import { useTranslation } from "../../../i18n";

const PLACEHOLDER_IMAGE = require("../../../../assets/images/crop-placeholder.png");

type Props = {
  item: VideoListItem;
  width?: number;
  onPress: (item: VideoListItem) => void;
  variant?: "card" | "row";
};

const DEFAULT_CARD_WIDTH = 260;

const TONE_COLORS: Record<StatusTone, string> = {
  success: colors.success,
  warning: colors.warning,
  danger: colors.danger,
  neutral: colors.textMuted,
};

export const DiagnosisCard: React.FC<Props> = ({
  item,
  width = DEFAULT_CARD_WIDTH,
  onPress,
  variant = "card",
}) => {
  const [imageFailed, setImageFailed] = useState(false);
  const { t, language } = useTranslation();

  const title = getDiagnosisTitle(item, language);
  const subtitle = getDiagnosisSubtitle(item, language);
  const tone = getStatusTone(item);
  const topFinding = getTopFinding(item);
  const processing = isProcessing(item);

  const imageUri = item.thumbnailUrl || topFinding?.evidenceUrl;

  useEffect(() => {
    setImageFailed(false);
  }, [imageUri]);

  const imageSource: ImageSourcePropType =
    imageUri && !imageFailed ? { uri: imageUri } : PLACEHOLDER_IMAGE;

  const metaParts = [formatRelativeTime(item.createdAt, language)].filter(
    Boolean,
  );

  if (topFinding && item.status === "completed") {
    metaParts.push(
      `${Math.round(topFinding.confidence * 100)}% ${t("common.confidence").toLowerCase()}`,
    );
  } else if (item.diagnosis?.results?.length) {
    metaParts.push(
      t("common.findingCount", { count: item.diagnosis.results.length }),
    );
  }

  if (variant === "row") {
    return (
      <Pressable
        onPress={() => onPress(item)}
        accessibilityRole="button"
        accessibilityLabel={t("diag.openA11y", { title })}
        style={({ pressed }) => [
          styles.row,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.rowThumb}>
          <Image
            source={imageSource}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImageFailed(true)}
            accessibilityIgnoresInvertColors
          />

          {processing ? (
            <View style={styles.rowThumbOverlay}>
              <ActivityIndicator
                size="small"
                color={colors.textOnDark}
              />
            </View>
          ) : null}
        </View>

        <View style={styles.rowBody}>
          <Text style={styles.rowTitle} numberOfLines={1}>
            {title}
          </Text>

          <View style={styles.subtitleRow}>
            <View
              style={[
                styles.dot,
                { backgroundColor: TONE_COLORS[tone] },
              ]}
            />
            <Text style={styles.rowSubtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          </View>

          {metaParts.length > 0 ? (
            <Text style={styles.rowMeta} numberOfLines={1}>
              {metaParts.join("  ·  ")}
            </Text>
          ) : null}
        </View>

        <View style={styles.chevronWrap}>
          <ChevronRight
            size={17}
            color={colors.textMuted}
            strokeWidth={2}
          />
        </View>
      </Pressable>
    );
  }

  const imageHeight = Math.round(width * 0.62);

  return (
    <Pressable
      onPress={() => onPress(item)}
      accessibilityRole="button"
      accessibilityLabel={t("diag.openA11y", { title })}
      style={({ pressed }) => [
        styles.card,
        { width },
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.imageWrap, { height: imageHeight }]}>
        <Image
          source={imageSource}
          style={styles.image}
          resizeMode="cover"
          onError={() => setImageFailed(true)}
          accessibilityIgnoresInvertColors
        />

        <View
          style={[StyleSheet.absoluteFill, styles.scrim]}
          pointerEvents="none"
        />

        {processing ? (
          <View style={styles.statusPill}>
            <ActivityIndicator size="small" color={colors.forest} />
            <Text style={styles.statusPillText}>{t("diag.analyzing")}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>

        <View style={styles.subtitleRow}>
          <View
            style={[
              styles.dot,
              { backgroundColor: TONE_COLORS[tone] },
            ]}
          />
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>

        {metaParts.length > 0 ? (
          <Text style={styles.meta} numberOfLines={1}>
            {metaParts.join("  ·  ")}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.75,
  },

  // Home screen row
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    minHeight: 96,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
  },
  rowThumb: {
    width: 68,
    height: 68,
    borderRadius: radii.md,
    overflow: "hidden",
    backgroundColor: colors.surfaceMuted,
    flexShrink: 0,
  },
  rowThumbOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(24, 53, 29, 0.45)",
  },
  rowBody: {
    flex: 1,
    minWidth: 0,
    gap: 5,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
    letterSpacing: -0.2,
  },
  rowSubtitle: {
    flex: 1,
    fontSize: 12,
    fontWeight: "500",
    color: colors.textMuted,
  },
  rowMeta: {
    fontSize: 11,
    color: colors.textMuted,
    opacity: 0.8,
  },
  chevronWrap: {
    width: 30,
    height: 30,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  // Shared image
  image: {
    width: "100%",
    height: "100%",
  },
  subtitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: radii.pill,
  },

  // Card variant
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  imageWrap: {
    width: "100%",
    backgroundColor: colors.surfaceMuted,
  },
  scrim: {
    backgroundColor: "rgba(24, 53, 29, 0.10)",
  },
  statusPill: {
    position: "absolute",
    top: spacing.sm,
    left: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: radii.pill,
    backgroundColor: colors.lime,
  },
  statusPillText: {
    color: colors.forest,
    fontSize: 11,
    fontWeight: "700",
  },
  body: {
    padding: spacing.md,
    gap: spacing.xs,
  },
  title: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  subtitle: {
    flex: 1,
    fontSize: 12,
    color: colors.textMuted,
  },
  meta: {
    fontSize: 11,
    color: colors.textMuted,
    opacity: 0.85,
  },
});
