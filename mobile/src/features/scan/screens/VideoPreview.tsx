import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { VideoView } from "expo-video";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { Flow } from "react-native-animated-spinkit";
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  ScanLine,
  Save,
  Leaf,
} from "lucide-react-native";
import { formatTime } from "../../../utils/formatTime";
import usePreview from "../hooks/usePreview";
import { CircularIconButton } from "../../../components/ui/CircularIconButton";
import { colors, radii, spacing } from "../../../theme";
import { useTranslation } from "../../../i18n";

/** Slim outline strokes, per DESIGN.md §11.1. */
const ICON_STROKE = 1.5;
const CONTROL_SIZE = 40;

const VideoPreviewScreen = () => {
  const { t } = useTranslation();
  const {
    isPlaying,
    isLoading,
    videoDuration,
    currentPosition,
    hasEnded,
    isAnalyzing,
    isSaving,
    uploadState,
    animatedPlayButtonStyle,
    animatedButtonStyle,
    player,
    videoUri,
    thumbnailUri,
    navigation,
    isOnline,

    handlePlayPause,
    handleRecapture,
    handleAnalyze,
    handleSaveDraft,
  } = usePreview();

  const isBusy = isAnalyzing || isSaving;
  const analyzeLabel =
    uploadState === "uploaded"
      ? t("preview.viewDiagnoses")
      : uploadState === "queued"
        ? t("preview.savedForUpload")
        : isOnline
          ? t("preview.analyzePlant")
          : t("preview.saveAndAnalyzeLater");

  const handleBack = () => {
    if (player) {
      player.pause();
    }
    navigation.goBack();
  };

  if (!videoUri) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <View style={styles.errorIcon}>
          <Leaf size={28} color={colors.green} strokeWidth={ICON_STROKE} />
        </View>
        <Text style={styles.errorTitle}>
          {t("preview.noVideoFoundTitle")}
        </Text>
        <Text style={styles.errorText}>
          {t("preview.noVideoFoundBody")}
        </Text>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={t("preview.goBack")}
        >
          <Text style={styles.primaryButtonText}>{t("preview.goBack")}</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      {/* Header */}
      <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
        <CircularIconButton
          onPress={handleBack}
          accessibilityLabel={t("preview.closePreview")}
          variant="neutral"
          size={CONTROL_SIZE}
        >
          <ArrowLeft size={20} color={colors.text} strokeWidth={ICON_STROKE} />
        </CircularIconButton>

        <Text style={styles.headerTitle}>{t("preview.headerTitle")}</Text>

        <View style={styles.headerPlaceholder} />
      </Animated.View>

      {/* Video card */}
      <View style={styles.videoContainer}>
        {/* Poster: a frame rendered from this very recording, so the card is
            never a black hole while the player warms up. */}
        {isLoading && thumbnailUri && (
          <Image
            source={{ uri: thumbnailUri }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            accessible={false}
          />
        )}

        <VideoView
          player={player}
          style={styles.video}
          contentFit="contain"
          nativeControls={false}
          // Android's SurfaceView ignores the parent's rounded corners.
          surfaceType="textureView"
        />

        {/* Loading Indicator */}
        {isLoading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={colors.lime} />
          </View>
        )}

        {/* Play/Pause Overlay */}
        {!isLoading && (
          <TouchableOpacity
            style={styles.playOverlay}
            onPress={handlePlayPause}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={
              isPlaying ? t("preview.pauseVideo") : t("preview.playVideo")
            }
          >
            {hasEnded ? (
              <View style={styles.replayButton}>
                <RotateCcw
                  size={18}
                  color={colors.textOnDark}
                  strokeWidth={ICON_STROKE}
                />
                <Text style={styles.replayText}>{t("preview.replay")}</Text>
              </View>
            ) : (
              <Animated.View
                style={[styles.playButton, animatedPlayButtonStyle]}
              >
                {isPlaying ? (
                  <Pause
                    size={30}
                    color={colors.textOnDark}
                    strokeWidth={ICON_STROKE}
                  />
                ) : (
                  <Play
                    size={30}
                    color={colors.textOnDark}
                    strokeWidth={ICON_STROKE}
                  />
                )}
              </Animated.View>
            )}
          </TouchableOpacity>
        )}

        {/* Video Progress Bar */}
        {!isLoading && videoDuration > 0 && (
          <View style={styles.progressContainer}>
            <View style={styles.progressBackground}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${(currentPosition / videoDuration) * 100}%` },
                ]}
              />
            </View>
            <Text style={styles.timeText}>
              {formatTime(currentPosition)} / {formatTime(videoDuration)}
            </Text>
          </View>
        )}
      </View>

      {/* Action Buttons */}
      <Animated.View
        entering={FadeInUp.delay(200).duration(400)}
        style={styles.actionsContainer}
      >
        {/* Analyze Button - Primary */}
        <Animated.View style={animatedButtonStyle}>
          <TouchableOpacity
            style={[styles.analyzeButton, isBusy && styles.buttonDisabled]}
            onPress={handleAnalyze}
            disabled={isBusy}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={analyzeLabel}
          >
            {isAnalyzing ? (
              <Flow size={32} color={colors.white} />
            ) : (
              <>
                <ScanLine size={18} color={colors.white} strokeWidth={1.9} />
                <Text style={styles.analyzeButtonText}>{analyzeLabel}</Text>
              </>
            )}
          </TouchableOpacity>
        </Animated.View>

        {uploadState ? (
          <Text style={styles.uploadStatusText}>
            {uploadState === "uploaded"
              ? t("preview.uploadedProcessing")
              : t("preview.savedOnDevice")}
          </Text>
        ) : null}

        {/* Secondary Actions */}
        <View style={styles.secondaryActions}>
          <TouchableOpacity
            style={[styles.secondaryButton, isBusy && styles.buttonDisabled]}
            onPress={handleRecapture}
            disabled={isBusy}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={t("preview.recaptureA11y")}
          >
            <RotateCcw
              size={18}
              color={colors.green}
              strokeWidth={ICON_STROKE}
            />
            <Text style={styles.secondaryButtonText}>
              {t("preview.recapture")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.secondaryButton, isBusy && styles.buttonDisabled]}
            onPress={handleSaveDraft}
            disabled={isBusy}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={t("preview.saveDraftA11y")}
          >
            {isSaving ? (
              <ActivityIndicator color={colors.green} size="small" />
            ) : (
              <>
                <Save
                  size={18}
                  color={colors.green}
                  strokeWidth={ICON_STROKE}
                />
                <Text style={styles.secondaryButtonText}>
                  {t("preview.saveToDraft")}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },

  // Missing-video state — mirrors the app's other empty states (§11.6).
  errorContainer: {
    flex: 1,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xxl,
  },
  errorIcon: {
    width: 60,
    height: 60,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
  },
  errorText: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
  primaryButton: {
    backgroundColor: colors.lime,
    paddingHorizontal: spacing.xxxl,
    paddingVertical: spacing.md,
    borderRadius: radii.pill,
  },
  primaryButtonText: {
    color: colors.forest,
    fontSize: 16,
    fontWeight: "700",
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
  },
  headerPlaceholder: {
    width: CONTROL_SIZE,
    height: CONTROL_SIZE,
  },

  // Video card — a dark rounded surface rather than a full-bleed band.
  videoContainer: {
    flex: 1,
    margin: spacing.xl,
    borderRadius: radii.lg,
    overflow: "hidden",
    backgroundColor: colors.charcoal,
    justifyContent: "center",
    alignItems: "center",
  },
  video: {
    flex: 1,
    width: "100%",
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.backdrop,
    alignItems: "center",
    justifyContent: "center",
  },
  playOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 0, 0, 0.15)",
  },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: radii.pill,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.outlineOnDark,
  },
  replayButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.backdrop,
    borderWidth: 1,
    borderColor: colors.outlineOnDark,
  },
  replayText: {
    color: colors.textOnDark,
    fontSize: 14,
    fontWeight: "600",
  },
  progressContainer: {
    position: "absolute",
    bottom: spacing.lg,
    left: spacing.lg,
    right: spacing.lg,
    gap: spacing.sm,
  },
  progressBackground: {
    height: 3,
    backgroundColor: colors.outlineOnDark,
    borderRadius: radii.pill,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.lime,
    borderRadius: radii.pill,
  },
  timeText: {
    color: colors.textOnDark,
    fontSize: 12,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },

  // Actions
  actionsContainer: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    backgroundColor: colors.white,
    gap: spacing.lg,
  },
  analyzeButton: {
    backgroundColor: colors.lime,
    borderRadius: radii.pill,
    paddingVertical: spacing.lg,
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  analyzeButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "700",
  },
  uploadStatusText: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
  },
  secondaryActions: {
    flexDirection: "row",
    gap: spacing.md,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
});

export default VideoPreviewScreen;
