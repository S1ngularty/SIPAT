import React from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Bell, MessageCircle } from "lucide-react-native";
import { colors, radii, spacing } from "../../../theme";
import { useTranslation } from "../../../i18n";

type Props = {
  onPressChat: () => void;
  onPressNotifications: () => void;
  /** Unread inbox rows; a badge is only drawn when this is above zero. */
  notificationCount?: number;
  isOffline?: boolean;
  propRefs: {
    messages: React.Ref<View> | undefined;
    notifications: React.Ref<View> | undefined;
  };
};

export const HomeHeader: React.FC<Props> = ({
  onPressChat,
  onPressNotifications,
  notificationCount = 0,
  isOffline = false,
  propRefs,
}) => {
  const { t } = useTranslation();
  const { messages, notifications } = propRefs;

  return (
    <View style={styles.container}>
      <View style={styles.brand}>
        <View style={styles.logoContainer}>
          <Image
            source={require("../../../../assets/splash-logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.brandName}>SIPAT</Text>
      </View>

      {!isOffline ? (
        <View style={styles.actions}>
          <Pressable
            onPress={onPressChat}
            accessibilityRole="button"
            accessibilityLabel={t("home.openChat")}
            hitSlop={6}
            style={({ pressed }) => [
              styles.iconButton,
              pressed && styles.pressed,
            ]}
            ref={messages}
          >
            <MessageCircle size={21} color={colors.forest} strokeWidth={1.9} />
          </Pressable>

          <Pressable
            onPress={onPressNotifications}
            accessibilityRole="button"
            accessibilityLabel={t("home.openNotifications")}
            hitSlop={6}
            style={({ pressed }) => [
              styles.iconButton,
              pressed && styles.pressed,
            ]}
            ref={notifications}
          >
            <Bell size={21} color={colors.forest} strokeWidth={1.9} />
            {notificationCount > 0 ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {notificationCount > 9 ? "9+" : notificationCount}
                </Text>
              </View>
            ) : null}
          </Pressable>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  logoContainer: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    backgroundColor: colors.green,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: 27,
    height: 27,
  },
  brandName: {
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: 1.5,
    color: colors.forest,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceMuted,
  },
  badge: {
    position: "absolute",
    top: 4,
    right: 4,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.danger,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.white,
  },
  pressed: {
    opacity: 0.65,
  },
});
