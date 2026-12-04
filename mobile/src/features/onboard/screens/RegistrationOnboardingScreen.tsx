
import React, { useRef, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Check } from "lucide-react-native";

import {
  colors,
  radii,
  spacing,
  typography,
} from "../../../theme";

import {
  PREFERRED_CROPS,
  formatCropLabel,
} from "../../profile/profileTypes";
import { useTranslation, getCropLabel } from "../../../i18n";

interface OnboardingSlide {
  id: string;
  image: ReturnType<typeof require>;
  key: "r1" | "r2" | "r3" | "r4" | "r5" | "r6" | "r7";
}

type Props = {
  onComplete: (preferredCrops: string[]) => void;
  onSkip?: (preferredCrops: string[]) => void;
};

const CROP_EMOJI: Record<string, string> = {
  tomato: "🍅",
  eggplant: "🍆",
  pepper: "🌶️",
  potato: "🥔",
};

const SLIDES: OnboardingSlide[] = [
  {
    id: "farmer-welcome",
    key: "r1",
    image: require("../../../../assets/onboard-assets/farmer-welcome.jpeg"),
  },
  {
    id: "scan",
    key: "r2",
    image: require("../../../../assets/onboard-assets/Scan a leaf with your phone.jpeg"),
  },
  {
    id: "diagnosis",
    key: "r3",
    image: require("../../../../assets/onboard-assets/Get a clear diagnosis.jpeg"),
  },
  {
    id: "recommendations",
    key: "r4",
    image: require("../../../../assets/onboard-assets/Follow simple, safe steps.jpeg"),
  },
  {
    id: "offline",
    key: "r5",
    image: require("../../../../assets/onboard-assets/Works even offline.jpeg"),
  },
  {
    id: "crop-preference",
    key: "r6",
    image: require("../../../../assets/onboard-assets/crop-preference.jpeg"),
  },
  {
    id: "welcome",
    key: "r7",
    image: require("../../../../assets/onboard-assets/welcome.jpeg"),
  },
];

export default function RegistrationOnboardingScreen({
  onComplete,
  onSkip,
}: Props) {
  const { width, height } = useWindowDimensions();
  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const { t, language } = useTranslation();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedCrops, setSelectedCrops] = useState<string[]>([]);

  const isLastSlide = currentIndex === SLIDES.length - 1;

  const contentWidth = Math.min(width - spacing.xl * 2, 360);
  const cropTileWidth = (contentWidth - spacing.md) / 2;
  const imageHeight = Math.min(height * 0.28, 270);

  const toggleCrop = (crop: string) => {
    setSelectedCrops((current) =>
      current.includes(crop)
        ? current.filter((value) => value !== crop)
        : [...current, crop],
    );
  };

  const goToSlide = (index: number) => {
    if (index < 0 || index >= SLIDES.length) return;

    listRef.current?.scrollToOffset({
      offset: width * index,
      animated: true,
    });

    setCurrentIndex(index);
  };

  const handleScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const index = Math.round(
      event.nativeEvent.contentOffset.x / width,
    );

    setCurrentIndex(index);
  };

  const handleNext = () => {
    if (isLastSlide) {
      onComplete(selectedCrops);
      return;
    }

    goToSlide(currentIndex + 1);
  };

  const handleBack = () => {
    goToSlide(currentIndex - 1);
  };

  const handleSkip = () => {
    (onSkip ?? onComplete)(selectedCrops);
  };

  const renderCropTiles = () => (
    <View style={[styles.cropGrid, { width: contentWidth }]}>
      {PREFERRED_CROPS.map((crop) => {
        const selected = selectedCrops.includes(crop.value);

        return (
          <Pressable
            key={crop.value}
            onPress={() => toggleCrop(crop.value)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={getCropLabel(language, crop.value)}
            style={({ pressed }) => [
              styles.cropTile,
              { width: cropTileWidth },
              selected && styles.cropTileSelected,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.cropEmoji}>
              {CROP_EMOJI[crop.value] ?? "🌱"}
            </Text>

            <Text
              style={[
                styles.cropLabel,
                selected && styles.cropLabelSelected,
              ]}
            >
              {getCropLabel(language, crop.value)}
            </Text>

            <View
              style={[
                styles.cropCheck,
                selected && styles.cropCheckSelected,
              ]}
            >
              {selected ? (
                <Check
                  size={12}
                  color={colors.white}
                  strokeWidth={3}
                />
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.brand}>SIPAT</Text>

        {!isLastSlide && (
          <Pressable
            onPress={handleSkip}
            accessibilityRole="button"
            accessibilityLabel={t("onboard.register.skipA11y")}
            hitSlop={12}
          >
            <Text style={styles.skipText}>{t("onboard.register.skip")}</Text>
          </Pressable>
        )}
      </View>

      {/* Slides */}
      <FlatList
        ref={listRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onMomentumScrollEnd={handleScrollEnd}
        scrollEventThrottle={16}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        renderItem={({ item }) => {
          const isCropSlide = item.id === "crop-preference";
          const isWelcomeSlide = item.id === "welcome";

          if (isCropSlide) {
            return (
              <View style={[styles.slide, { width }]}>
                <ScrollView
                  style={styles.cropScroll}
                  contentContainerStyle={styles.cropScrollContent}
                  showsVerticalScrollIndicator={false}
                  nestedScrollEnabled
                  directionalLockEnabled
                >
                  <View
                    style={[
                      styles.imageContainer,
                      { height: imageHeight },
                    ]}
                  >
                    <Image
                      source={item.image}
                      style={styles.image}
                      resizeMode="contain"
                      accessibilityLabel={t(
                        `onboard.register.${item.key}.title`,
                      )}
                    />
                  </View>

                  <View
                    style={[
                      styles.textContainer,
                      styles.cropTextContainer,
                    ]}
                  >
                    <Text style={styles.title}>
                      {t(`onboard.register.${item.key}.title`)}
                    </Text>
                  </View>

                  {renderCropTiles()}
                </ScrollView>
              </View>
            );
          }

          return (
            <View style={[styles.slide, { width }]}>
              <View
                style={[
                  styles.imageContainer,
                  { height: imageHeight },
                ]}
              >
                <Image
                  source={item.image}
                  style={styles.image}
                  resizeMode="contain"
                  accessibilityLabel={t(
                    `onboard.register.${item.key}.title`,
                  )}
                />
              </View>

              <View style={styles.textContainer}>
                <Text style={styles.title}>
                  {t(`onboard.register.${item.key}.title`)}
                </Text>

                <Text style={styles.description}>
                  {t(`onboard.register.${item.key}.description`)}
                </Text>

                {isWelcomeSlide && selectedCrops.length > 0 ? (
                  <View style={styles.summaryRow}>
                    {selectedCrops.map((crop) => (
                      <View key={crop} style={styles.summaryChip}>
                        <Text style={styles.summaryChipText}>
                          {formatCropLabel(crop, language)}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            </View>
          );
        }}
      />

      {/* Footer */}
      <View style={styles.footer}>
        {/* Pagination */}
        <View style={styles.pagination}>
          {SLIDES.map((slide, index) => (
            <View
              key={slide.id}
              style={[
                styles.dot,
                currentIndex === index && styles.activeDot,
              ]}
            />
          ))}
        </View>

        {/* Navigation */}
        <View style={styles.navigation}>
          {currentIndex > 0 ? (
            <Pressable
              onPress={handleBack}
              style={styles.backButton}
              accessibilityRole="button"
            >
              <Text style={styles.backText}>
                {t("onboard.register.back")}
              </Text>
            </Pressable>
          ) : (
            <View style={styles.backButton} />
          )}

          <Pressable
            onPress={handleNext}
            style={({ pressed }) => [
              styles.nextButton,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
          >
            <Text style={styles.nextText}>
              {isLastSlide
                ? t("onboard.register.start")
                : t("onboard.register.continue")}
            </Text>
          </Pressable>
        </View>

        <Text style={styles.stepText}>
          {t("onboard.register.step", {
            current: currentIndex + 1,
            total: SLIDES.length,
          })}
        </Text>
      </View>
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
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },

  brand: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 2,
    color: colors.forest,
  },

  skipText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textMuted,
  },

  slide: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
  },

  imageContainer: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },

  image: {
    width: "100%",
    height: "100%",
  },

  cropScroll: {
    flex: 1,
    width: "100%",
  },

  cropScrollContent: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.md,
    paddingBottom: spacing.xxxl,
  },

  cropTextContainer: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },

  cropGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: spacing.md,
    alignSelf: "center",
  },

  cropTile: {
    aspectRatio: 1,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },

  cropTileSelected: {
    borderColor: colors.green,
    borderWidth: 1.5,
    backgroundColor: colors.white,
  },

  cropEmoji: {
    fontSize: 34,
  },

  cropLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },

  cropLabelSelected: {
    color: colors.forest,
  },

  cropCheck: {
    position: "absolute",
    top: spacing.sm,
    right: spacing.sm,
    width: 20,
    height: 20,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },

  cropCheckSelected: {
    borderColor: colors.green,
    backgroundColor: colors.green,
  },

  textContainer: {
    alignItems: "center",
    marginTop: spacing.xl,
    paddingHorizontal: spacing.sm,
  },

  title: {
    ...typography.screenTitle,
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "800",
    color: colors.forest,
    textAlign: "center",
  },

  description: {
    marginTop: spacing.md,
    ...typography.body,
    fontSize: 15,
    lineHeight: 23,
    color: colors.textMuted,
    textAlign: "center",
  },

  summaryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: spacing.sm,
    marginTop: spacing.lg,
  },

  summaryChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.green,
  },

  summaryChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.forest,
  },

  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },

  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    marginBottom: spacing.xl,
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.borderStrong,
  },

  activeDot: {
    width: 22,
    backgroundColor: colors.green,
  },

  navigation: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },

  backButton: {
    minWidth: 80,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.md,
  },

  backText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textMuted,
  },

  nextButton: {
    flex: 1,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.lime,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
  },

  nextText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.forest,
  },

  pressed: {
    opacity: 0.75,
  },

  stepText: {
    marginTop: spacing.md,
    textAlign: "center",
    fontSize: 12,
    color: colors.textMuted,
  },
});
