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
import { colors, radii, spacing } from "../../../theme";
import { PREFERRED_CROPS, formatCropLabel } from "../../profile/profileTypes";

interface OnboardingSlide {
  id: string;
  image: ReturnType<typeof require>;
  title: string;
  description: string;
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
    image: require("../../../../assets/onboard-assets/farmer-welcome.jpeg"),
    title: "Welcome to SIPAT",
    description:
      "Your companion in understanding crop health and making better farming decisions.",
  },
  {
    id: "scan",
    image: require("../../../../assets/onboard-assets/Scan a leaf with your phone.jpeg"),
    title: "Scan a leaf with your phone",
    description:
      "Record a short video of your crops and let SIPAT examine the visible conditions.",
  },
  {
    id: "diagnosis",
    image: require("../../../../assets/onboard-assets/Get a clear diagnosis.jpeg"),
    title: "Get a clear diagnosis",
    description:
      "Understand detected crop diseases and pests through AI-assisted analysis.",
  },
  {
    id: "recommendations",
    image: require("../../../../assets/onboard-assets/Follow simple, safe steps.jpeg"),
    title: "Follow simple, safe steps",
    description:
      "Get practical recommendations to help you manage the problems found in your crops.",
  },
  {
    id: "offline",
    image: require("../../../../assets/onboard-assets/Works even offline.jpeg"),
    title: "Works even offline",
    description:
      "Access your saved crop-care guides and record videos even without an internet connection.",
  },
  {
    id: "crop-preference",
    image: require("../../../../assets/onboard-assets/crop-preference.jpeg"),
    title: "Choose your preferred crops",
    description:
      "Tell us which crops you grow so we can make your SIPAT experience more relevant.",
  },
  {
    id: "welcome",
    image: require("../../../../assets/onboard-assets/welcome.jpeg"),
    title: "You're ready to grow",
    description:
      "Let's make crop monitoring simpler. Start exploring what SIPAT can do for your farm.",
  },
];

export default function RegistrationOnboardingScreen({
  onComplete,
  onSkip,
}: Props) {
  const { width, height } = useWindowDimensions();
  const listRef = useRef<FlatList<OnboardingSlide>>(null);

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

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);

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
            accessibilityLabel={crop.label}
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
              style={[styles.cropLabel, selected && styles.cropLabelSelected]}
            >
              {crop.label}
            </Text>

            <View
              style={[styles.cropCheck, selected && styles.cropCheckSelected]}
            >
              {selected ? (
                <Check size={12} color={colors.white} strokeWidth={3} />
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
            accessibilityLabel="Skip onboarding"
            hitSlop={12}
          >
            <Text style={styles.skipText}>Skip</Text>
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
                      accessibilityLabel={item.title}
                    />
                  </View>

                  <View
                    style={[
                      styles.textContainer,
                      styles.cropTextContainer,
                    ]}
                  >
                    <Text style={styles.title}>{item.title}</Text>
                    <Text style={styles.cropHint}>
                      Select all that apply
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
                style={[styles.imageContainer, { height: imageHeight }]}
              >
                <Image
                  source={item.image}
                  style={styles.image}
                  resizeMode="contain"
                  accessibilityLabel={item.title}
                />
              </View>

              <View style={styles.textContainer}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.description}>{item.description}</Text>

                {isWelcomeSlide && selectedCrops.length > 0 ? (
                  <View style={styles.summaryRow}>
                    {selectedCrops.map((crop) => (
                      <View key={crop} style={styles.summaryChip}>
                        <Text style={styles.summaryChipText}>
                          {formatCropLabel(crop)}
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
              style={[styles.dot, currentIndex === index && styles.activeDot]}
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
              <Text style={styles.backText}>Back</Text>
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
              {isLastSlide ? "Get Started" : "Continue"}
            </Text>
          </Pressable>
        </View>

        <Text style={styles.stepText}>
          {currentIndex + 1} of {SLIDES.length}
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
    color: colors.text,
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
  },
  cropTextContainer: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  cropHint: {
    marginTop: spacing.sm,
    fontSize: 13,
    fontWeight: "600",
    color: colors.textMuted,
    textAlign: "center",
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
    borderWidth: 1.5,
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
    backgroundColor: "rgba(134, 198, 83, 0.16)",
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
    borderWidth: 1.5,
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
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
  },
  description: {
    marginTop: spacing.md,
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
    backgroundColor: "rgba(134, 198, 83, 0.16)",
    borderWidth: 1,
    borderColor: colors.lime,
  },
  summaryChipText: {
    fontSize: 12,
    fontWeight: "700",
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
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceMuted,
  },
  activeDot: {
    width: 22,
    backgroundColor: colors.text,
  },
  navigation: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  backButton: {
    minWidth: 80,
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
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.text,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
  },
  nextText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.white,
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
