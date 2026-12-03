import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  useWindowDimensions,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ImageSourcePropType,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "../../../i18n";

const colors = {
  forest: "#18351D",
  green: "#52782B",
  lime: "#86C653",
  white: "#FFFFFF",
  border: "#D1D6D0",
  text: "#1D1D1B",
  textMuted: "#6B7280",
};

type Slide = {
  id: "s1" | "s2" | "s3";
  image?: ImageSourcePropType | undefined;
};

const slides: Slide[] = [
  {
    id: "s1",
    image: require("../../../../assets/welcome-assets/1.jpeg"),
  },
  {
    id: "s2",
    image: require("../../../../assets/welcome-assets/2.jpeg"),
  },
  {
    id: "s3",
    image: require("../../../../assets/welcome-assets/3.jpeg"),
  },
];

type Props = {
  onGetStarted?: () => void;
  onSkip?: () => void;
};

export default function OnboardingScreen({ onGetStarted, onSkip }: Props) {
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<Slide>>(null);
  const { t } = useTranslation();

  const [activeIndex, setActiveIndex] = useState(0);

  const isLastSlide = activeIndex === slides.length - 1;

  const handleNext = () => {
    if (isLastSlide) {
      onGetStarted?.();
      return;
    }

    listRef.current?.scrollToIndex({
      index: activeIndex + 1,
      animated: true,
    });
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);

    setActiveIndex(index);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>SIPAT</Text>

        {!isLastSlide && (
          <Pressable onPress={onSkip ?? onGetStarted}>
            <Text style={styles.skipText}>{t("onboard.welcome.skip")}</Text>
          </Pressable>
        )}
      </View>

      {/* Slides */}
      <FlatList
        ref={listRef}
        data={slides}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        scrollEventThrottle={16}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            {/* Illustration placeholder */}
            <View style={styles.illustrationContainer}>
              <Image
                source={item.image}
                style={styles.illustration}
                resizeMode="contain"
              />
            </View>

            {/* Content */}
            <View style={styles.content}>
              <Text style={styles.subheading}>
                {t(`onboard.welcome.${item.id}.subheading`)}
              </Text>

              <Text style={styles.headline}>
                {t(`onboard.welcome.${item.id}.headline`)}
              </Text>

              <Text style={styles.description}>
                {t(`onboard.welcome.${item.id}.description`)}
              </Text>
            </View>
          </View>
        )}
      />

      {/* Footer */}
      <View style={styles.footer}>
        {/* Pagination */}
        <View style={styles.pagination}>
          {slides.map((slide, index) => (
            <View
              key={slide.id}
              style={[styles.dot, activeIndex === index && styles.activeDot]}
            />
          ))}
        </View>

        {/* Navigation button */}
        <Pressable
          onPress={handleNext}
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.buttonText}>
            {isLastSlide
              ? t("onboard.welcome.start")
              : t("onboard.welcome.next")}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F7F2",
  },

  header: {
    height: 60,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  logo: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 2,
    color: colors.forest,
  },

  skipText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.green,
  },

  slide: {
    flex: 1,
    paddingHorizontal: 24,
  },

  illustrationContainer: {
    flex: 1,
    minHeight: 220,
    alignItems: "center",
    justifyContent: "center",
  },

  illustration: {
    width: "100%",
    height: "100%",
  },

  content: {
    paddingBottom: 28,
  },

  subheading: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: colors.green,
    marginBottom: 14,
  },

  headline: {
    fontSize: 30,
    lineHeight: 39,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 14,
  },

  description: {
    fontSize: 15,
    lineHeight: 24,
    color: colors.textMuted,
  },

  footer: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 20,
    gap: 28,
  },

  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: 10,
    backgroundColor: colors.border,
  },

  activeDot: {
    width: 24,
    backgroundColor: colors.green,
  },

  button: {
    height: 54,
    backgroundColor: colors.lime,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  buttonPressed: {
    opacity: 0.8,
  },

  buttonText: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.forest,
  },
});
