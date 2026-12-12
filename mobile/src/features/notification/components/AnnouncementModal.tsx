import React from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Megaphone } from "lucide-react-native";

import { colors, radii, spacing } from "../../../theme";
import { useTranslation } from "../../../i18n";
import type { AppNotification } from "../notificationTypes";

type Props = {
  notification: AppNotification | null;
  onClose: () => void;
};

/**
 * Full announcement content opened from the notification screen. The list row
 * only shows a preview, so the modal renders the whole message.
 */
export const AnnouncementModal: React.FC<Props> = ({
  notification,
  onClose,
}) => {
  const { t } = useTranslation();
  const visible = notification !== null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card} onPress={() => {}}>
          <View style={styles.badge}>
            <Megaphone size={16} color={colors.green} strokeWidth={1.9} />
            <Text style={styles.badgeText}>{t("notifications.announcement")}</Text>
          </View>

          <Text style={styles.title}>{notification?.title}</Text>

          {notification ? (
            <Text style={styles.date}>
              {new Date(notification.createdAt).toLocaleString()}
            </Text>
          ) : null}

          <ScrollView
            style={styles.bodyScroll}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.body}>{notification?.body}</Text>
          </ScrollView>

          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={t("common.close")}
            style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
          >
            <Text style={styles.closeText}>{t("common.close")}</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.backdrop,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.xxl,
  },
  card: {
    width: "100%",
    maxHeight: "80%",
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.green,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 19,
    fontWeight: "700",
    color: colors.text,
    lineHeight: 25,
  },
  date: {
    fontSize: 12,
    color: colors.textMuted,
  },
  bodyScroll: {
    marginTop: spacing.xs,
  },
  bodyContent: {
    paddingBottom: spacing.xs,
  },
  body: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.text,
  },
  closeButton: {
    alignSelf: "flex-end",
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.lime,
  },
  closeText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.forest,
  },
  pressed: {
    opacity: 0.75,
  },
});
