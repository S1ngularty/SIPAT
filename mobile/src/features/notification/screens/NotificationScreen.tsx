import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  BellRing,
  CheckCheck,
  ChevronLeft,
  Info,
  Megaphone,
  Microscope,
  type LucideIcon,
} from "lucide-react-native";

import { colors, radii, spacing } from "../../../theme";
import { useTranslation } from "../../../i18n";
import type { Language } from "../../../i18n/types";
import type { TranslationKey } from "../../../i18n";
import { CategoryFilterList } from "../../../components/ui/CategoryFilterList";
import { Skeleton } from "../../../components/ui/SkeletonComponent";
import { OfflineNotice } from "../../../components/common/OfflineNotice";
import { useNetwork } from "../../../network/NetworkProvider";
import { useNotificationContext } from "../../../modules/notification/NotificationProvider";
import { useNotifications } from "../hooks/useNotifications";
import type { NotificationFilter } from "../hooks/useNotifications";
import { AnnouncementModal } from "../components/AnnouncementModal";
import type { AppNotification } from "../notificationTypes";
import type { UserStackParamList } from "../../../navigations/UserNavigation";

type NotificationNavigation = NativeStackNavigationProp<
  UserStackParamList,
  "Notifications"
>;

/** Filter chips: all / unread / one per meaningful type. */
const FILTERS: Array<{ value: NotificationFilter; labelKey: TranslationKey }> = [
  { value: "all", labelKey: "notifications.filterAll" },
  { value: "unread", labelKey: "notifications.filterUnread" },
  { value: "announcement", labelKey: "notifications.filterAnnouncements" },
  { value: "analysis", labelKey: "notifications.filterAnalysis" },
];

const TYPE_LABEL_KEYS: Record<AppNotification["type"], TranslationKey> = {
  announcement: "notifications.announcement",
  analysis: "notifications.analysis",
  system: "notifications.system",
};

const TYPE_ICONS: Record<AppNotification["type"], LucideIcon> = {
  announcement: Megaphone,
  analysis: Microscope,
  system: Info,
};

const formatRelativeTime = (
  dateString: string,
  language: Language = "en",
): string => {
  const date = new Date(dateString);
  const diffMs = Date.now() - date.getTime();

  if (Number.isNaN(date.getTime())) return "";

  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1)
    return language === "tl" ? "Ngayon lang" : "Just now";
  if (diffMins < 60)
    return language === "tl" ? `${diffMins}m` : `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;

  return date.toLocaleDateString();
};

const NotificationSkeleton: React.FC = () => (
  <View style={styles.skeletonRow}>
    <Skeleton width={40} height={40} borderRadius={12} />
    <View style={styles.skeletonBody}>
      <Skeleton width="70%" height={13} borderRadius={4} />
      <Skeleton width="90%" height={11} borderRadius={4} />
      <Skeleton width="35%" height={10} borderRadius={4} />
    </View>
  </View>
);

interface NotificationRowProps {
  item: AppNotification;
  onPress: (item: AppNotification) => void;
}

const NotificationRow: React.FC<NotificationRowProps> = ({ item, onPress }) => {
  const { t, language } = useTranslation();

  const Icon = TYPE_ICONS[item.type];
  const iconColor =
    item.type === "announcement"
      ? colors.green
      : item.type === "analysis" && item.data.status === "failed"
        ? colors.danger
        : item.type === "analysis"
          ? colors.success
          : colors.textMuted;

  return (
    <Pressable
      onPress={() => onPress(item)}
      accessibilityRole="button"
      accessibilityLabel={item.title}
      style={({ pressed }) => [
        styles.row,
        !item.isRead && styles.rowUnread,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.iconWrap}>
        <Icon size={20} color={iconColor} strokeWidth={1.8} />
      </View>

      <View style={styles.rowBody}>
        <View style={styles.rowTitleLine}>
          <Text
            style={[styles.rowTitle, !item.isRead && styles.rowTitleUnread]}
            numberOfLines={1}
          >
            {item.title}
          </Text>
          {!item.isRead ? <View style={styles.unreadDot} /> : null}
        </View>

        <Text style={styles.rowMessage} numberOfLines={2}>
          {item.body}
        </Text>

        <Text style={styles.rowMeta}>
          {t(TYPE_LABEL_KEYS[item.type])} ·{" "}
          {formatRelativeTime(item.createdAt, language)}
        </Text>
      </View>
    </Pressable>
  );
};

export const NotificationScreen: React.FC = () => {
  const navigation = useNavigation<NotificationNavigation>();
  const { isOffline } = useNetwork();
  const { t } = useTranslation();
  const notificationContext = useNotificationContext();

  const [filter, setFilter] = useState<NotificationFilter>("all");
  const [selectedAnnouncement, setSelectedAnnouncement] =
    useState<AppNotification | null>(null);

  const {
    notifications,
    isLoading,
    isRefreshing,
    hasMore,
    unreadCount,
    error,
    refresh,
    reload,
    loadMore,
    markRead,
    markAllRead,
  } = useNotifications({ enabled: !isOffline, filter });

  // Keep the inbox fresh without showing a skeleton when coming back.
  useFocusEffect(
    useCallback(() => {
      if (!isOffline) reload();
    }, [isOffline, reload]),
  );

  const visibleNotifications = useMemo(
    () =>
      filter === "unread"
        ? notifications.filter((item) => !item.isRead)
        : notifications,
    [filter, notifications],
  );

  const filterCategories = useMemo(
    () =>
      FILTERS.map(({ value, labelKey }) => ({
        value,
        label: t(labelKey),
      })),
    [t],
  );

  const handlePress = useCallback(
    async (item: AppNotification) => {
      if (!item.isRead) {
        await markRead(item.id);
        notificationContext?.refreshUnread?.();
      }

      if (item.type === "announcement") {
        setSelectedAnnouncement(item);
        return;
      }

      if (item.type === "analysis") {
        // Completed analyses have a detail screen. Failed ones never produced
        // a diagnosis, so they land on the list where the farmer can retry.
        //
        // The detail screen loads by diagnosis id, so pass that id as `videoId`
        // (the legacy route param name). `fallbackVideoId` lets it recover when
        // the stored diagnosis id is stale but the video still exists.
        const diagnosisId = item.data.diagnosisId;
        const videoId = item.data.videoId;
        const failed = item.data.status === "failed";

        if (!failed && (diagnosisId || videoId)) {
          navigation.navigate("DiagnosisDetail", {
            videoId: diagnosisId || videoId!,
            fallbackVideoId: videoId,
          });
          return;
        }

        navigation.navigate("HomeTabs", { screen: "Diagnoses" });
      }
    },
    [markRead, navigation, notificationContext],
  );

  const handleMarkAllRead = useCallback(async () => {
    await markAllRead();
    notificationContext?.refreshUnread?.();
  }, [markAllRead, notificationContext]);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel={t("common.back")}
          hitSlop={8}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        >
          <ChevronLeft size={22} color={colors.text} strokeWidth={1.8} />
        </Pressable>

        <View style={styles.headerCopy}>
          <Text style={styles.headerTitle}>{t("notifications.title")}</Text>
          <Text style={styles.headerSubtitle}>
            {t("notifications.subtitle")}
          </Text>
        </View>

        <Pressable
          onPress={handleMarkAllRead}
          disabled={unreadCount === 0}
          accessibilityRole="button"
          accessibilityLabel={t("notifications.markAllRead")}
          hitSlop={8}
          style={({ pressed }) => [
            styles.markAllButton,
            unreadCount === 0 && styles.markAllDisabled,
            pressed && styles.pressed,
          ]}
        >
          <CheckCheck size={20} color={colors.green} strokeWidth={1.9} />
        </Pressable>
      </View>

      {isOffline ? (
        <View style={styles.offlineWrap}>
          <OfflineNotice />
        </View>
      ) : (
        <>
          <View style={styles.filters}>
            <CategoryFilterList
              categories={filterCategories}
              active={filter}
              onChange={setFilter}
              accessibilityLabel={t("common.filters")}
            />
          </View>

          {isLoading ? (
            <View style={styles.skeletonList}>
              <NotificationSkeleton />
              <NotificationSkeleton />
              <NotificationSkeleton />
              <NotificationSkeleton />
            </View>
          ) : error ? (
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <BellRing size={26} color={colors.green} strokeWidth={1.8} />
              </View>
              <Text style={styles.emptyTitle}>
                {t("notifications.loadError")}
              </Text>
              <Pressable
                onPress={refresh}
                style={({ pressed }) => [
                  styles.retryButton,
                  pressed && styles.pressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={t("common.tryAgain")}
              >
                <Text style={styles.retryText}>{t("common.tryAgain")}</Text>
              </Pressable>
            </View>
          ) : (
            <FlatList
              data={visibleNotifications}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <NotificationRow item={item} onPress={handlePress} />
              )}
              contentContainerStyle={[
                styles.listContent,
                visibleNotifications.length === 0 && styles.listEmpty,
              ]}
              refreshControl={
                <RefreshControl
                  refreshing={isRefreshing}
                  onRefresh={refresh}
                  tintColor={colors.green}
                  colors={[colors.green]}
                />
              }
              onEndReached={hasMore ? loadMore : undefined}
              onEndReachedThreshold={0.5}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.empty}>
                  <View style={styles.emptyIcon}>
                    <BellRing
                      size={26}
                      color={colors.green}
                      strokeWidth={1.8}
                    />
                  </View>
                  <Text style={styles.emptyTitle}>
                    {t("notifications.emptyTitle")}
                  </Text>
                  <Text style={styles.emptyBody}>
                    {filter === "unread"
                      ? t("notifications.emptyUnread")
                      : t("notifications.emptyBody")}
                  </Text>
                </View>
              }
              ListFooterComponent={
                hasMore ? (
                  <View style={styles.footer}>
                    <ActivityIndicator color={colors.textMuted} />
                  </View>
                ) : null
              }
            />
          )}
        </>
      )}

      <AnnouncementModal
        notification={selectedAnnouncement}
        onClose={() => setSelectedAnnouncement(null)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceMuted,
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
    letterSpacing: -0.4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  markAllButton: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceMuted,
  },
  markAllDisabled: {
    opacity: 0.4,
  },
  filters: {
    paddingBottom: spacing.sm,
  },
  listContent: {
    paddingBottom: spacing.xxl,
  },
  listEmpty: {
    flexGrow: 1,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    marginHorizontal: spacing.xl,
    marginVertical: spacing.xs,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
  },
  rowUnread: {
    borderColor: colors.green,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  rowBody: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  rowTitleLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  rowTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
    color: colors.text,
  },
  rowTitleUnread: {
    fontWeight: "700",
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.green,
  },
  rowMessage: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.textMuted,
  },
  rowMeta: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 1,
  },
  skeletonList: {
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  skeletonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginHorizontal: spacing.xl,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  skeletonBody: {
    flex: 1,
    gap: spacing.sm,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xxxl,
    paddingVertical: spacing.xxxl,
  },
  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.xs,
    textAlign: "center",
  },
  emptyBody: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: 19,
    maxWidth: 280,
  },
  retryButton: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.lime,
  },
  retryText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.forest,
  },
  footer: {
    paddingVertical: spacing.lg,
  },
  offlineWrap: {
    paddingTop: spacing.lg,
  },
  pressed: {
    opacity: 0.7,
  },
});
