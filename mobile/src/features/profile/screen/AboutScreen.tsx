import React from "react";
import {
  Image,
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
  ChevronLeft,
  ClipboardList,
  ScanSearch,
  ShieldAlert,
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
const APP_VERSION = "1.0.0";

const APP_LOGO = require("../../../../assets/main-icon.png");

const FEATURES: { key: string; icon: LucideIcon; labelKey: TranslationKey }[] = [
  { key: "scan", icon: Video, labelKey: "about.feature.scan" },
  { key: "identify", icon: ScanSearch, labelKey: "about.feature.identify" },
  { key: "guide", icon: ClipboardList, labelKey: "about.feature.guide" },
  { key: "offline", icon: WifiOff, labelKey: "about.feature.offline" },
];

export default function AboutScreen() {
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

        <Text style={styles.navTitle}>{t("about.title")}</Text>
        <View style={styles.navSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* App identity */}
        <View style={styles.identity}>
          <Image
            source={APP_LOGO}
            style={styles.logo}
            resizeMode="cover"
            accessibilityLabel={t("common.appLogo")}
          />
          <Text style={styles.brand}>SIPAT</Text>
          <Text style={styles.tagline}>{t("about.tagline")}</Text>
          <Text style={styles.version}>
            {t("about.version", { version: APP_VERSION })}
          </Text>
        </View>

        {/* What is SIPAT */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("about.whatTitle")}</Text>
          <Text style={styles.bodyText}>{t("about.whatBody")}</Text>
        </View>

        {/* How it helps */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("about.howTitle")}</Text>
          <Text style={styles.bodyText}>{t("about.howBody")}</Text>

          <View style={styles.featureList}>
            {FEATURES.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <View
                  key={feature.key}
                  style={[
                    styles.featureRow,
                    index > 0 && styles.rowDivider,
                  ]}
                >
                  <Icon
                    size={22}
                    color={colors.green}
                    strokeWidth={1.8}
                  />
                  <Text style={styles.featureText}>
                    {t(feature.labelKey)}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Disclaimer */}
        <View style={styles.section}>
          <View style={styles.noteBox}>
            <View style={styles.noteHeader}>
              <ShieldAlert
                size={22}
                color={colors.warning}
                strokeWidth={1.9}
              />
              <Text style={styles.noteTitle}>{t("about.noteTitle")}</Text>
            </View>
            <Text style={styles.bodyText}>{t("about.noteBody")}</Text>
          </View>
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

  // App identity
  identity: {
    alignItems: "center",
    paddingHorizontal: MARGIN,
    paddingTop: spacing.xl,
    paddingBottom: 26,
    borderBottomWidth: 1,
    borderBottomColor: OUTLINE,
  },
  logo: {
    width: 92,
    height: 92,
    borderRadius: 16,
  },
  brand: {
    marginTop: spacing.md,
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: 2,
    color: colors.text,
  },
  tagline: {
    marginTop: spacing.xs,
    fontSize: 17,
    lineHeight: 25,
    textAlign: "center",
    color: BODY,
  },
  version: {
    marginTop: spacing.sm,
    fontSize: 15,
    color: colors.textMuted,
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
    marginBottom: spacing.sm,
  },
  bodyText: {
    fontSize: 17,
    lineHeight: 27,
    color: BODY,
  },

  // Features
  featureList: {
    marginTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: OUTLINE,
  },
  featureRow: {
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
  featureText: {
    flex: 1,
    fontSize: 17,
    lineHeight: 25,
    color: colors.text,
  },

  // Disclaimer
  noteBox: {
    borderWidth: 1,
    borderColor: OUTLINE,
    borderRadius: 10,
    padding: spacing.lg,
    backgroundColor: colors.white,
  },
  noteHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  noteTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
  },
});
