import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {
  History,
  ScanLine,
  BookOpen,
  User,
  LucideIcon,
  Microscope,
  Bell,
} from "lucide-react-native";
import {
  useBottomTabBarHeight,
  type BottomTabBarProps,
} from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

//Screens
import HomeScreen from "../features/home/screens/Home";
import { DiagnosisListScreen } from "../features/diagnosis/screens/DiagnosisListScreen";
import { BottomTabBar } from "./components/BottomTabBar";
import { UserStackParamList } from "./UserNavigation"; // Import your stack param list
import { colors, spacing } from "../theme";
import AccountSettingsScreen from "../features/profile/screen/AccountSettingsScreen";
import { useNetwork } from "../network/NetworkProvider";
import { OFFLINE_ROUTE_NAMES } from "./offlineRoutes";
import { useTranslation } from "../i18n";
import { NotificationScreen } from "../features/notification/screens/NotificationScreen";

// Define types for navigation
export type TabParamList = {
  Home: undefined;
  Diagnoses: undefined;
  Scan: undefined;
  Notification: undefined;
  Profile: undefined;
};

interface ScreenContent {
  icon: LucideIcon;
  title: string;
  subtitle: string;
}

interface PlaceholderScreenProps {
  route: {
    name: keyof TabParamList;
  };
}

// Placeholder Screens
const PlaceholderScreen: React.FC<PlaceholderScreenProps> = ({ route }) => {
  const tabBarHeight = useBottomTabBarHeight();
  const { t } = useTranslation();

  const screenContent: Record<keyof TabParamList, ScreenContent> = {
    Home: {
      icon: BookOpen,
      title: t("nav.home"),
      subtitle: t("nav.placeholder.homeSubtitle"),
    },
    Notification: {
      icon: Bell,
      title: t("nav.notification"),
      subtitle: t("nav.placeholder.notificatoinSubtitle"),
    },
    Scan: {
      icon: ScanLine,
      title: t("nav.scan"),
      subtitle: t("nav.placeholder.scanSubtitle"),
    },
    Diagnoses: {
      icon: BookOpen,
      title: t("nav.placeholder.diagnosesTitle"),
      subtitle: t("nav.placeholder.diagnosesSubtitle"),
    },
    Profile: {
      icon: User,
      title: t("nav.profile"),
      subtitle: t("nav.placeholder.profileSubtitle"),
    },
  };

  const content: ScreenContent =
    screenContent[route.name] || screenContent.Home;
  const IconComponent: LucideIcon = content.icon;

  return (
    <View
      style={[styles.placeholderContainer, { paddingBottom: tabBarHeight }]}
    >
      <View style={styles.placeholderIconContainer}>
        <IconComponent size={48} color={colors.green} strokeWidth={1.5} />
      </View>
      <Text style={styles.placeholderTitle}>{content.title}</Text>
      <Text style={styles.placeholderSubtitle}>{content.subtitle}</Text>
      <View style={styles.placeholderBadge}>
        <Text style={styles.placeholderBadgeText}>
          {t("nav.comingSoon")}
        </Text>
      </View>
    </View>
  );
};

// Special Scan placeholder that navigates to VideoScanning
const ScanPlaceholderScreen: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<UserStackParamList>>();
  const tabBarHeight = useBottomTabBarHeight();
  const { t } = useTranslation();

  return (
    <View
      style={[styles.placeholderContainer, { paddingBottom: tabBarHeight }]}
    >
      <View style={styles.placeholderIconContainer}>
        <ScanLine size={48} color={colors.green} strokeWidth={1.5} />
      </View>
      <Text style={styles.placeholderTitle}>{t("nav.scan")}</Text>
      <Text style={styles.placeholderSubtitle}>
        {t("nav.placeholder.scanSubtitle")}
      </Text>
      <TouchableOpacity
        style={styles.scanActionButton}
        onPress={() => navigation.navigate("VideoScanning")}
        accessibilityRole="button"
        accessibilityLabel={t("nav.startScan")}
      >
        <ScanLine size={20} color={colors.forest} strokeWidth={2} />
        <Text style={styles.scanActionButtonText}>
          {t("nav.startScan")}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const Tab = createBottomTabNavigator<TabParamList>();

const renderTabBar = (props: BottomTabBarProps) => <BottomTabBar {...props} />;

const HomeTabNavigator: React.FC = () => {
  const { isOffline } = useNetwork();
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={renderTabBar}
      screenOptions={{
        headerShown: false,
      }}
      // The bar hides online-only tabs in limited mode; this listener also
      // blocks any programmatic tab press that targets one of them.
      screenListeners={({ route }) => ({
        tabPress: (event) => {
          if (isOffline && !OFFLINE_ROUTE_NAMES.has(route.name)) {
            event.preventDefault();
          }
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: t("nav.home"), animation: "shift" }}
      />
      <Tab.Screen
        name="Diagnoses"
        component={DiagnosisListScreen}
        options={{ tabBarLabel: t("nav.diagnoses"), animation: "shift" }}
      />
      <Tab.Screen
        name="Scan"
        component={ScanPlaceholderScreen}
        options={{ tabBarLabel: t("nav.scan"), animation: "shift" }}
      />
      <Tab.Screen
        name="Notification"
        component={NotificationScreen}
        options={{ tabBarLabel: t("nav.notification"), animation: "shift" }}
      />
      <Tab.Screen
        name="Profile"
        component={AccountSettingsScreen}
        options={{ tabBarLabel: t("nav.profile"), animation: "shift" }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  placeholderContainer: {
    flex: 1,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
  },
  placeholderIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xl,
  },
  placeholderTitle: {
    fontSize: 28,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  placeholderSubtitle: {
    fontSize: 16,
    color: colors.textMuted,
    textAlign: "center",
    marginBottom: spacing.xl,
  },
  placeholderBadge: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 20,
  },
  placeholderBadgeText: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: "500",
  },
  scanActionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.lime,
    paddingHorizontal: spacing.xxl,
    paddingVertical: 14,
    borderRadius: 25,
    gap: spacing.sm,
  },
  scanActionButtonText: {
    color: colors.forest,
    fontSize: 16,
    fontWeight: "600",
  },
});

export default HomeTabNavigator;
