
import React, { useRef, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, radii, spacing } from "../../../theme";

interface OnboardingSlide {
  id: string;
  image: ReturnType<typeof require>;
  title: string;
  description: string;
}

type Props = {
  onComplete: () => void;
  onSkip?: () => void;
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

  const isLastSlide = currentIndex === SLIDES.length - 1;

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
      onComplete();
      return;
    }

    goToSlide(currentIndex + 1);
  };

  const handleBack = () => {
    goToSlide(currentIndex - 1);
  };

  const handleSkip = () => {
    (onSkip ?? onComplete)();
  };

  const imageHeight = Math.min(height * 0.43, 380);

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
        renderItem={({ item }) => (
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
                accessibilityLabel={item.title}
              />
            </View>

            <View style={styles.textContainer}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.description}>
                {item.description}
              </Text>
            </View>
          </View>
        )}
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
