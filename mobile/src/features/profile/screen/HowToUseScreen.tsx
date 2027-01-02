import React from "react";
import {
  Image,
  ImageSourcePropType,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  History,
  MessageCircle,
  ScanLine,
  Video,
  WifiOff,
  type LucideIcon,
} from "lucide-react-native";

import { colors, spacing } from "../../../theme";
import { useTranslation, type TranslationKey } from "../../../i18n";
import type { UserStackParamList } from "../../../navigations/UserNavigation";

const MARGIN = 22;
const OUTLINE = "#D1D6D0";
const BODY = "#3F4650";

const SCAN_IMAGE = require("../../../../assets/onboard-assets/Scan a leaf with your phone.jpeg");
const DIAGNOSIS_IMAGE = require("../../../../assets/onboard-assets/Get a clear diagnosis.jpeg");
const STEPS_IMAGE = require("../../../../assets/onboard-assets/Follow simple, safe steps.jpeg");

const FLOW_STEPS: {
  key: string;
  icon: LucideIcon;
  labelKey: TranslationKey;
}[] = [
  { key: "video", icon: Video, labelKey: "howto.flow.video" },
  { key: "analyze", icon: ScanLine, labelKey: "howto.flow.analyze" },
  { key: "guide", icon: ClipboardList, labelKey: "howto.flow.guide" },
];

const OTHER_TOOLS: {
  key: string;
  icon: LucideIcon;
  titleKey: TranslationKey;
  bodyKey: TranslationKey;
}[] = [
  {
    key: "flora",
    icon: MessageCircle,
    titleKey: "howto.other.flora.title",
    bodyKey: "howto.other.flora.body",
  },
  {
    key: "guides",
    icon: BookOpen,
    titleKey: "howto.other.guides.title",
    bodyKey: "howto.other.guides.body",
  },
  {
    key: "history",
    icon: History,
    titleKey: "howto.other.history.title",
    bodyKey: "howto.other.history.body",
  },
  {
    key: "offline",
    icon: WifiOff,
    titleKey: "howto.other.offline.title",
    bodyKey: "howto.other.offline.body",
  },
];

const Step: React.FC<{
  number: number;
  title: string;
  body: string;
  image?: ImageSourcePropType;
  isFirst?: boolean;
  children?: React.ReactNode;
}> = ({ number, title, body, image, isFirst = false, children }) => (
  <View style={[styles.step, !isFirst && styles.stepDivider]}>
    <View style={styles.stepHeader}>
      <Text style={styles.stepNumber}>
        {String(number).padStart(2, "0")}
      </Text>
      <Text style={styles.stepTitle}>{title}</Text>
    </View>

    <Text style={styles.bodyText}>{body}</Text>

    {image ? (
      <Image
        source={image}
        style={styles.stepImage}
        resizeMode="contain"
        accessible={false}
      />
    ) : null}

    {children}
  </View>
);

export default function HowToUseScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<UserStackParamList>>();
  const { t } = useTranslation();

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <View style={styles.navBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel={t("common.back")}
          hitSlop={12}
          style={styles.navButton}
        >
          <ChevronLeft size={26} color={colors.text} strokeWidth={1.8} />
        </Pressable>

        <Text style={styles.navTitle}>{t("howto.title")}</Text>
        <View style={styles.navSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Main use case */}
        <View style={styles.headingBlock}>
          <Text style={styles.eyebrow}>{t("howto.heroKicker")}</Text>
          <Text style={styles.heading}>{t("howto.heroTitle")}</Text>
          <Text style={styles.lead}>{t("howto.heroBody")}</Text>
        </View>

        <View style={styles.imageWrap}>
          <Image
            source={SCAN_IMAGE}
            style={styles.heroImage}
            resizeMode="contain"
            accessible={false}
          />
        </View>

        {/* Visual flow */}
        <View
          style={styles.section}
          accessibilityRole="summary"
          accessibilityLabel={FLOW_STEPS.map((step) => t(step.labelKey)).join(
            " → ",
          )}
        >
          <View style={styles.flowRow}>
            {FLOW_STEPS.map((step, index) => {
              const Icon = step.icon;

              return (
                <React.Fragment key={step.key}>
                  <View style={styles.flowStep}>
                    <Icon
                      size={26}
                      color={colors.green}
                      strokeWidth={1.8}
                    />
                    <Text style={styles.flowLabel}>{t(step.labelKey)}</Text>
                  </View>

                  {index < FLOW_STEPS.length - 1 ? (
                    <ChevronRight
                      size={20}
                      color={colors.textMuted}
                      strokeWidth={2}
                      style={styles.flowArrow}
                    />
                  ) : null}
                </React.Fragment>
              );
            })}
          </View>
        </View>

        {/* Steps */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("howto.stepsTitle")}</Text>

          <Step
            number={1}
            title={t("howto.step1.title")}
            body={t("howto.step1.body")}
            isFirst
          />

          <Step
            number={2}
            title={t("howto.step2.title")}
            body={t("howto.step2.body")}
          >
            <View style={styles.analysisBox}>
              <ScanLine size={22} color={colors.green} strokeWidth={1.8} />
              <View style={styles.analysisText}>
                <Text style={styles.analysisTitle}>
                  {t("howto.step2.visualTitle")}
                </Text>
                <Text style={styles.analysisBody}>
                  {t("howto.step2.visualBody")}
                </Text>
              </View>
            </View>
          </Step>

          <Step
            number={3}
            title={t("howto.step3.title")}
            body={t("howto.step3.body")}
            image={DIAGNOSIS_IMAGE}
          />

          <Step
            number={4}
            title={t("howto.step4.title")}
            body={t("howto.step4.body")}
            image={STEPS_IMAGE}
          />
        </View>

        {/* Other tools */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("howto.otherTitle")}</Text>

          {OTHER_TOOLS.map((tool, index) => {
            const Icon = tool.icon;

            return (
              <View
                key={tool.key}
                style={[styles.toolRow, index > 0 && styles.rowDivider]}
              >
                <Icon size={22} color={colors.green} strokeWidth={1.8} />
                <View style={styles.toolText}>
                  <Text style={styles.toolTitle}>{t(tool.titleKey)}</Text>
                  <Text style={styles.toolBody}>{t(tool.bodyKey)}</Text>
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.section}>
          <Pressable
            onPress={() => navigation.navigate("VideoScanning")}
            accessibilityRole="button"
            accessibilityLabel={t("howto.cta")}
            style={({ pressed }) => [
              styles.cta,
              pressed && styles.pressed,
            ]}
          >
            <ScanLine size={22} color={colors.forest} strokeWidth={1.9} />
            <Text style={styles.ctaText}>{t("howto.cta")}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.white,
  },

  // Navigation
  navBar: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: MARGIN - 8,
  },
  navButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  navTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: colors.text,
    letterSpacing: -0.2,
  },
  navSpacer: {
    width: 40,
  },

  scrollContent: {
    paddingBottom: spacing.xxxl,
  },

  // Heading
  headingBlock: {
    paddingHorizontal: MARGIN,
    paddingTop: spacing.md,
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: colors.textMuted,
  },
  heading: {
    marginTop: spacing.sm,
    fontSize: 28,
    lineHeight: 35,
    fontWeight: "600",
    color: colors.text,
    letterSpacing: -0.5,
  },
  lead: {
    marginTop: spacing.md,
    fontSize: 17,
    lineHeight: 27,
    color: BODY,
  },

  imageWrap: {
    paddingHorizontal: MARGIN,
    paddingTop: spacing.xl,
  },
  heroImage: {
    width: "100%",
    aspectRatio: 4 / 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: OUTLINE,
    backgroundColor: colors.white,
  },

  // Sections
  section: {
    paddingHorizontal: MARGIN,
    paddingTop: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: colors.text,
    letterSpacing: -0.2,
    marginBottom: spacing.xs,
  },
  bodyText: {
    fontSize: 17,
    lineHeight: 27,
    color: BODY,
  },

  // Flow
  flowRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: OUTLINE,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
  },
  flowStep: {
    flex: 1,
    alignItems: "center",
    gap: spacing.xs,
  },
  flowLabel: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "600",
    color: colors.text,
    textAlign: "center",
  },
  flowArrow: {
    marginTop: 4,
  },

  // Steps
  step: {
    paddingTop: spacing.lg,
  },
  stepDivider: {
    marginTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: OUTLINE,
  },
  stepHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  stepNumber: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "700",
    color: colors.green,
    fontVariant: ["tabular-nums"],
  },
  stepTitle: {
    flex: 1,
    fontSize: 18,
    lineHeight: 25,
    fontWeight: "600",
    color: colors.text,
  },
  stepImage: {
    width: "100%",
    aspectRatio: 4 / 3,
    marginTop: spacing.md,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: OUTLINE,
    backgroundColor: colors.white,
  },
  analysisBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginTop: spacing.md,
    padding: spacing.lg,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: OUTLINE,
    backgroundColor: colors.white,
  },
  analysisText: {
    flex: 1,
    gap: 2,
  },
  analysisTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "600",
    color: colors.text,
  },
  analysisBody: {
    fontSize: 15,
    lineHeight: 21,
    color: colors.textMuted,
  },

  // Other tools
  toolRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: OUTLINE,
  },
  toolText: {
    flex: 1,
    gap: 3,
  },
  toolTitle: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: "600",
    color: colors.text,
  },
  toolBody: {
    fontSize: 15,
    lineHeight: 23,
    color: BODY,
  },

  // CTA
  cta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    height: 54,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.green,
    backgroundColor: colors.white,
  },
  ctaText: {
    fontSize: 17,
    fontWeight: "600",
    color: colors.forest,
  },
  pressed: {
    opacity: 0.65,
  },
});
