import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  SectionList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  StyleSheet,
  Modal,
  TextInput,
  Pressable,
  Alert,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import {Bounce, Chase, Swing, Wander} from "react-native-animated-spinkit"
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSpring,
  Easing,
  cancelAnimation,
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import {
  Leaf,
  Pencil,
  RotateCcw,
  ScanLine,
  Search,
  Trash2,
  Video,
} from "lucide-react-native";

import { useVideoList } from "../hooks/useVideoList";
import type { VideoListItem, TrackResult } from "../diagnosisTypes";
import { Skeleton } from "../../../components/ui/SkeletonComponent";
import { CategoryFilterList } from "../../../components/ui/CategoryFilterList";
import { colors, radii, spacing } from "../../../theme";
import { scheduleOnRN } from "react-native-worklets";
import { useNetwork } from "../../../network/NetworkProvider";
import { useTranslation, translate, getCropLabel, type TranslationKey } from "../../../i18n";
import type { Language } from "../../../i18n/types";

// ==========================================
// ICONS
// ==========================================

/** Slim outline weight shared by every icon on this screen (§11). */
const ICON_STROKE = 1.5;

// ==========================================
// HELPERS
// ==========================================

const getDisplayName = (
  item: VideoListItem,
  language: Language = "en",
): string => {
  const named = item.diagnosis?.diagnosisName?.trim();
  if (named) return named;
  return item.originalFileName || translate(language, "diag.untitledVideo");
};

const getTopFinding = (item: VideoListItem): TrackResult | null => {
  const results = item.diagnosis?.results;

  if (!results || results.length === 0) {
    return null;
  }

  return results.reduce((best, curr) =>
    curr.confidence > best.confidence ? curr : best,
  );
};

const formatRelativeTime = (
  dateString: string,
  language: Language = "en",
): string => {
  const date = new Date(dateString);
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return translate(language, "common.justNow");
  if (diffMins < 60)
    return translate(language, "common.minutesAgo", { count: diffMins });
  if (diffHours < 24)
    return translate(language, "common.hoursAgo", { count: diffHours });
  if (diffDays < 7)
    return translate(language, "common.daysAgo", { count: diffDays });
  return date.toLocaleDateString();
};

// ==========================================
// DATE BUCKETS
// ==========================================

type DateBucket = "today" | "yesterday" | "last3Days" | "last7Days" | "older";

const BUCKET_ORDER: DateBucket[] = [
  "today",
  "yesterday",
  "last3Days",
  "last7Days",
  "older",
];

const BUCKET_KEYS: Record<DateBucket, TranslationKey> = {
  today: "diag.filterToday",
  yesterday: "diag.filterYesterday",
  last3Days: "diag.filterLast3Days",
  last7Days: "diag.filterLast7Days",
  older: "diag.filterOlder",
};

const getDateBucket = (dateString: string): DateBucket => {
  const date = new Date(dateString);
  const now = new Date();

  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();

  const startOfYesterday = startOfToday - 86400000;
  const startOf3DaysAgo = startOfToday - 2 * 86400000;
  const startOf7DaysAgo = startOfToday - 6 * 86400000;

  const ts = date.getTime();

  if (ts >= startOfToday) return "today";
  if (ts >= startOfYesterday) return "yesterday";
  if (ts >= startOf3DaysAgo) return "last3Days";
  if (ts >= startOf7DaysAgo) return "last7Days";

  return "older";
};

const DiagnosisItemSkeleton: React.FC = () => (
  <View style={styles.skeletonItem}>
    {/* Video thumbnail placeholder */}
    <Skeleton width={42} height={42} borderRadius={10} />

    {/* Diagnosis title and metadata placeholders */}
    <View style={styles.skeletonContent}>
      <Skeleton width="75%" height={14} borderRadius={4} />

      <Skeleton width="90%" height={12} borderRadius={4} />

      <Skeleton width="45%" height={10} borderRadius={4} />
    </View>

    {/* Confidence placeholder */}
    <View style={styles.skeletonTrailing}>
      <Skeleton width={34} height={14} borderRadius={4} />
      <Skeleton width={48} height={8} borderRadius={4} />
    </View>
  </View>
);

const DiagnosisListSkeleton: React.FC = () => (
  <View style={styles.skeletonList}>
    <View style={styles.sectionHeader}>
      <Skeleton width={65} height={12} borderRadius={4} />
    </View>

    {Array.from({ length: 5 }, (_, index) => (
      <DiagnosisItemSkeleton key={index} />
    ))}
  </View>
);

// ==========================================
// FILTER CHIPS
// ==========================================

type FilterValue = "all" | DateBucket;

/**
 * Date buckets offered as filters. They are rendered by the shared
 * `CategoryFilterList`, so the Diagnoses chips match Home exactly
 * (lime fill + check glyph for the active chip).
 */
const FILTERS: { value: FilterValue; labelKey: TranslationKey }[] = [
  { value: "all", labelKey: "diag.filterAll" },
  { value: "today", labelKey: "diag.filterToday" },
  { value: "yesterday", labelKey: "diag.filterYesterday" },
  { value: "last3Days", labelKey: "diag.filterLast3Days" },
  { value: "last7Days", labelKey: "diag.filterLast7Days" },
  { value: "older", labelKey: "diag.filterOlder" },
];

// ==========================================
// RIPPLE
// ==========================================

const RIPPLE_SIZE = 300;
const RIPPLE_DURATION = 450;

interface RippleProps {
  x: number;
  y: number;
  onDone: () => void;
}

const Ripple: React.FC<RippleProps> = ({ x, y, onDone }) => {
  const progress = useSharedValue(0);
  const opacity = useSharedValue(0.15);

  React.useEffect(() => {
    progress.value = withTiming(
      1,
      { duration: RIPPLE_DURATION, easing: Easing.out(Easing.quad) },
      (finished) => {
        if (finished) scheduleOnRN(onDone);
      },
    );
    opacity.value = withTiming(0, {
      duration: RIPPLE_DURATION,
      easing: Easing.out(Easing.quad),
    });
  }, [progress, opacity, onDone]);

  const style = useAnimatedStyle(() => {
    const size = RIPPLE_SIZE * progress.value;
    return {
      position: "absolute",
      left: x - size / 2,
      top: y - size / 2,
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: colors.charcoal,
      opacity: opacity.value,
    };
  });

  return <Animated.View pointerEvents="none" style={style} />;
};

// ==========================================
// SWIPEABLE WRAPPER
// ==========================================

const ACTION_WIDTH = 76;

/** One action revealed by swiping a row left (edit / retry / delete). */
interface SwipeAction {
  key: string;
  label: string;
  icon: React.ReactNode;
  /** Background of the action tile; delete uses the stronger border token. */
  backgroundColor: string;
  onPress: () => void;
}

interface SwipeableProps {
  children: React.ReactNode;
  actions: SwipeAction[];
  onLongPress: () => void;
  /** Omitted for rows that have no detail screen (e.g. failed videos). */
  onPress?: () => void;
}

const SwipeableRow: React.FC<SwipeableProps> = ({
  children,
  actions,
  onLongPress,
  onPress,
}) => {
  const translateX = useSharedValue(0);
  const startX = useSharedValue(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [ripple, setRipple] = useState<{
    x: number;
    y: number;
    key: number;
  } | null>(null);

  // Rows carry a different number of actions (failed/cancelled rows swap
  // "rename" for "retry"), so the reveal distance follows the action count.
  const actionsWidth = actions.length * ACTION_WIDTH;

  const springConfig = {
    damping: 30,
    stiffness: 400,
    mass: 0.6,
    overshootClamping: true,
  };

  const showActions = (show: boolean) => {
    setIsRevealed(show);
  };

  const close = () => {
    translateX.value = withSpring(0, springConfig);
    showActions(false);
  };

  const triggerRipple = (x: number, y: number) => {
    setRipple({ x, y, key: Date.now() });
  };

  const panGesture = Gesture.Pan()
    .activeOffsetX([-8, 8])
    .failOffsetY([-12, 12])
    .onStart(() => {
      startX.value = translateX.value;
      scheduleOnRN(showActions, true);
    })
    .onUpdate((e) => {
      const next = startX.value + e.translationX;

      if (next > 0) {
        translateX.value = 0;
      } else if (next < -actionsWidth - 30) {
        translateX.value = -actionsWidth - 30;
      } else {
        translateX.value = next;
      }
    })
    .onEnd((e) => {
      const shouldOpen =
        translateX.value < -actionsWidth / 2 || e.velocityX < -500;

      if (shouldOpen) {
        translateX.value = withSpring(-actionsWidth, springConfig);
        scheduleOnRN(showActions, true);
      } else {
        translateX.value = withSpring(0, springConfig);
        scheduleOnRN(showActions, false);
      }
    });

  const tapGesture = Gesture.Tap()
    .maxDuration(250)
    .onEnd((e, success) => {
      if (!success || !onPress) return;
      scheduleOnRN(triggerRipple, e.x, e.y);
      scheduleOnRN(onPress);
    });

  const longPressGesture = Gesture.LongPress()
    .minDuration(400)
    .onStart(() => {
      scheduleOnRN(onLongPress);
    });

  const composed = Gesture.Race(
    panGesture,
    Gesture.Exclusive(longPressGesture, tapGesture),
  );

  const contentStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <View style={styles.swipeWrapper}>
      {isRevealed && (
        <View style={styles.actionsContainer}>
          {actions.map((action) => (
            <TouchableOpacity
              key={action.key}
              style={[
                styles.action,
                { backgroundColor: action.backgroundColor },
              ]}
              onPress={() => {
                close();
                action.onPress();
              }}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={action.label}
            >
              {action.icon}
            </TouchableOpacity>
          ))}
        </View>
      )}

      <GestureDetector gesture={composed}>
        <Animated.View style={[styles.swipeContent, contentStyle]}>
          {children}

          {ripple && (
            <Ripple
              key={ripple.key}
              x={ripple.x}
              y={ripple.y}
              onDone={() => setRipple(null)}
            />
          )}
        </Animated.View>
      </GestureDetector>
    </View>
  );
};

// ==========================================
// LIST ITEM
// ==========================================

interface DiagnosisItemProps {
  item: VideoListItem;
  onPress: (item: VideoListItem) => void;
  onRename: (item: VideoListItem) => void;
  onDelete: (item: VideoListItem) => void;
  onRetry: (item: VideoListItem) => void;
  onOpenMenu: (item: VideoListItem) => void;
}

const DiagnosisItem: React.FC<DiagnosisItemProps> = ({
  item,
  onPress,
  onRename,
  onDelete,
  onRetry,
  onOpenMenu,
}) => {
  const rotation = useSharedValue(0);
  const { t, language } = useTranslation();

  const diagnosis = item.diagnosis;
  const hasDiagnosis = !!diagnosis;
  const topFinding = getTopFinding(item);
  const status = item.status;

  // A failed or cancelled analysis cannot make progress on its own: offer a
  // retry plus a delete right on the row. This is also the only way to get rid
  // of a video that never produced a diagnosis.
  const needsRetry = status === "failed" || status === "cancelled";

  // A video without a diagnosis is still moving through the pipeline and gets
  // a spinner; once it has a diagnosis the card shows its confidence instead.
  const isProcessing =
    !hasDiagnosis &&
    (status === "pending_upload" ||
      status === "uploaded" ||
      status === "processing");

  React.useEffect(() => {
    if (!isProcessing) {
      cancelAnimation(rotation);
      rotation.value = 0;
      return;
    }

    rotation.value = 0;
    rotation.value = withRepeat(
      withTiming(360, {
        duration: 1200,
        easing: Easing.linear,
      }),
      -1,
      false,
    );

    return () => {
      cancelAnimation(rotation);
    };
  }, [isProcessing, rotation]);

  const spinnerStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const getStatusLabel = (): string => {
    if (diagnosis && topFinding) {
      return `${getCropLabel(language, topFinding.crop)} · ${topFinding.condition}`;
    }

    switch (status) {
      case "pending_upload":
        return t("diag.waitingUpload");
      case "uploaded":
        return t("diag.queuedAnalysis");
      case "processing":
        return t("diag.analyzingVideo");
      case "completed":
        return t("diag.analysisComplete");
      case "failed":
        return t("diag.analysisFailed");
      case "cancelled":
        return t("diag.analysisCancelled");
      default:
        return t("diag.unknownStatus");
    }
  };

  const getStatusColor = (): string => {
    if (hasDiagnosis) return colors.success;

    switch (status) {
      case "failed":
        return colors.danger;
      case "cancelled":
        return colors.warning;
      default:
        return colors.textMuted;
    }
  };

  const content = (
    <View style={styles.item}>
      <View style={styles.thumbnail}>
        {item.thumbnailUrl ? (
          <Image
            source={{ uri: item.thumbnailUrl }}
            style={styles.thumbnailImage}
            resizeMode="cover"
          />
        ) : (
          <Video size={19} color={colors.textMuted} strokeWidth={ICON_STROKE} />
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1} ellipsizeMode="middle">
          {getDisplayName(item, language)}
        </Text>

        <View style={styles.subtitleRow}>
          <View
            style={[styles.statusDot, { backgroundColor: getStatusColor() }]}
          />
          <Text style={styles.subtitle} numberOfLines={1}>
            {getStatusLabel()}
          </Text>
        </View>

        <Text style={styles.meta}>
          {formatRelativeTime(item.createdAt, language)}
          {diagnosis?.results?.length
            ? ` · ${t("common.findingCount", {
                count: diagnosis.results.length,
              })}`
            : ""}
        </Text>
      </View>

      <View style={styles.trailing}>
        {hasDiagnosis && topFinding && (
          <View style={styles.confidenceContainer}>
            <Text style={styles.percent}>
              {Math.round(topFinding.confidence * 100)}%
            </Text>
            <Text style={styles.confidenceLabel}>
              {t("diag.confidenceLabel")}
            </Text>
          </View>
        )}

        {isProcessing && (
         <Swing size={28} color={colors.lime}/>
        )}
      </View>
    </View>
  );

  // Failed / cancelled rows swap the "rename" action for a "retry": they have
  // no diagnosis to rename, and retrying is the only useful action there.
  const actions: SwipeAction[] = [];

  if (hasDiagnosis) {
    actions.push({
      key: "rename",
      label: t("diag.renameAction"),
      backgroundColor: colors.surfaceMuted,
      icon: <Pencil size={22} color={colors.text} strokeWidth={ICON_STROKE} />,
      onPress: () => onRename(item),
    });
  }

  if (needsRetry) {
    actions.push({
      key: "retry",
      label: t("diag.retryAnalysis"),
      backgroundColor: colors.surfaceMuted,
      icon: (
        <RotateCcw size={22} color={colors.green} strokeWidth={ICON_STROKE} />
      ),
      onPress: () => onRetry(item),
    });
  }

  if (actions.length > 0) {
    actions.push({
      key: "delete",
      label: t("diag.deleteVideo"),
      backgroundColor: colors.borderStrong,
      icon: (
        <Trash2 size={22} color={colors.danger} strokeWidth={ICON_STROKE} />
      ),
      onPress: () => onDelete(item),
    });
  }

  // Rows still in the pipeline stay non-actionable: deleting them mid-analysis
  // would race the worker. Only finished / failed rows can be swiped.
  if (actions.length === 0) {
    return <View style={styles.staticWrapper}>{content}</View>;
  }

  return (
    <SwipeableRow
      actions={actions}
      // Only videos that already have a diagnosis have a detail screen.
      onPress={hasDiagnosis ? () => onPress(item) : undefined}
      onLongPress={() => onOpenMenu(item)}
    >
      {content}
    </SwipeableRow>
  );
};

// ==========================================
// SECTION HEADER
// ==========================================

const SectionHeader: React.FC<{
  title: string;
  count: number;
}> = ({ title, count }) => (
  <View style={styles.sectionHeader}>
    <View style={styles.sectionHeaderLeft}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCountContainer}>
        <Text style={styles.sectionCount}>{count}</Text>
      </View>
    </View>
  </View>
);

// ==========================================
// RENAME MODAL
// ==========================================

interface RenameModalProps {
  visible: boolean;
  initialValue: string;
  onCancel: () => void;
  onSubmit: (value: string) => void;
}

const RenameModal: React.FC<RenameModalProps> = ({
  visible,
  initialValue,
  onCancel,
  onSubmit,
}) => {
  const [value, setValue] = useState(initialValue);
  const { t } = useTranslation();

  React.useEffect(() => {
    if (visible) setValue(initialValue);
  }, [visible, initialValue]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <Pressable style={styles.modalBackdrop} onPress={onCancel}>
        <Pressable style={styles.modalCard} onPress={() => {}}>
          <Text style={styles.modalTitle}>{t("diag.renameTitle")}</Text>

          <TextInput
            value={value}
            onChangeText={setValue}
            autoFocus
            placeholder={t("diag.renamePlaceholder")}
            placeholderTextColor={colors.textMuted}
            style={styles.modalInput}
            selectionColor={colors.green}
          />

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={[styles.modalButton, styles.modalButtonGhost]}
              onPress={onCancel}
              activeOpacity={0.7}
            >
              <Text style={styles.modalButtonGhostText}>
                {t("common.cancel")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalButton, styles.modalButtonPrimary]}
              onPress={() => onSubmit(value)}
              activeOpacity={0.8}
              disabled={!value.trim()}
            >
              <Text style={styles.modalButtonPrimaryText}>
                {t("diag.rename")}
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

// ==========================================
// ACTION SHEET (long-press menu)
// ==========================================

interface ActionSheetProps {
  item: VideoListItem | null;
  onClose: () => void;
  onRename: (item: VideoListItem) => void;
  onDelete: (item: VideoListItem) => void;
  onRetry: (item: VideoListItem) => void;
}

const ActionSheet: React.FC<ActionSheetProps> = ({
  item,
  onClose,
  onRename,
  onDelete,
  onRetry,
}) => {
  const { t, language } = useTranslation();

  if (!item) return null;

  const needsRetry = item.status === "failed" || item.status === "cancelled";

  return (
    <Modal
      visible={!!item}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable style={styles.sheetCard} onPress={() => {}}>
          <Text style={styles.sheetTitle} numberOfLines={1}>
            {getDisplayName(item, language)}
          </Text>

          {needsRetry ? (
            <TouchableOpacity
              style={styles.sheetAction}
              onPress={() => {
                onClose();
                onRetry(item);
              }}
              activeOpacity={0.7}
            >
              <RotateCcw
                size={18}
                color={colors.green}
                strokeWidth={ICON_STROKE}
              />
              <Text style={styles.sheetActionText}>
                {t("diag.retryAnalysis")}
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.sheetAction}
              onPress={() => {
                onClose();
                onRename(item);
              }}
              activeOpacity={0.7}
            >
              <Pencil size={18} color={colors.text} strokeWidth={ICON_STROKE} />
              <Text style={styles.sheetActionText}>
                {t("diag.renameAction")}
              </Text>
            </TouchableOpacity>
          )}

          <View style={styles.sheetDivider} />

          <TouchableOpacity
            style={styles.sheetAction}
            onPress={() => {
              onClose();
              onDelete(item);
            }}
            activeOpacity={0.7}
          >
            <Trash2
              size={18}
              color={colors.danger}
              strokeWidth={ICON_STROKE}
            />
            <Text
              style={[styles.sheetActionText, styles.sheetActionTextDanger]}
            >
              {t("diag.deleteVideo")}
            </Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

// ==========================================
// EMPTY STATE
// ==========================================

interface EmptyStateProps {
  onRecord: () => void;
  hasFilter: boolean;
}

const EmptyState: React.FC<EmptyStateProps> = ({ onRecord, hasFilter }) => {
  const { t } = useTranslation();

  return (
    <View style={styles.empty}>
      <View style={styles.emptyIconContainer}>
        {hasFilter ? (
          <Search size={26} color={colors.green} strokeWidth={1.8} />
        ) : (
          <Leaf size={26} color={colors.green} strokeWidth={1.8} />
        )}
      </View>

      <Text style={styles.emptyTitle}>
        {hasFilter ? t("diag.noResults") : t("diag.noVideosTitle")}
      </Text>

      <Text style={styles.emptyText}>
        {hasFilter ? t("diag.noResultsBody") : t("diag.noVideosBody")}
      </Text>

      <TouchableOpacity
        style={styles.emptyButton}
        onPress={onRecord}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={t("diag.recordVideo")}
      >
        <ScanLine size={18} color={colors.forest} strokeWidth={2.2} />
        <Text style={styles.emptyButtonText}>{t("diag.recordVideo")}</Text>
      </TouchableOpacity>
    </View>
  );
};

// ==========================================
// HEADER
// ==========================================

const Header: React.FC = () => {
  const { t } = useTranslation();

  return (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>{t("diag.title")}</Text>
      <Text style={styles.headerSubtitle}>{t("diag.headerSubtitle")}</Text>
    </View>
  );
};

// ==========================================
// MAIN SCREEN
// ==========================================

export const DiagnosisListScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const tabBarHeight = useBottomTabBarHeight();
  const { isOffline } = useNetwork();
  const { t, language } = useTranslation();

  const {
    videos,
    isLoading,
    isRefreshing,
    refresh,
    reload,
    loadMore,
    hasMore,
    renameVideo,
    deleteVideo,
    retryVideo,
  } = useVideoList({ enabled: !isOffline });

  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");
  const [menuTarget, setMenuTarget] = useState<VideoListItem | null>(null);
  const [renameTarget, setRenameTarget] = useState<VideoListItem | null>(null);

  // Silent on focus: update rows in place instead of flashing the skeleton.
  useFocusEffect(
    useCallback(() => {
      if (!isOffline) reload();
    }, [isOffline, reload]),
  );

  const handleItemPress = (item: VideoListItem) => {
    // Only videos that already have a diagnosis open the detail screen.
    if (!item.diagnosis) return;

    navigation.getParent().navigate("DiagnosisDetail", {
      videoId: item.diagnosis._id,
    });
  };

  const handleRecord = () => {
    navigation.getParent()?.navigate("VideoScanning");
  };

  const handleOpenMenu = (item: VideoListItem) => {
    setMenuTarget(item);
  };

  const handleOpenRename = (item: VideoListItem) => {
    setRenameTarget(item);
  };

  const handleSubmitRename = async (value: string) => {
    if (!renameTarget?.diagnosis) {
      setRenameTarget(null);
      return;
    }

    const diagnosisId = renameTarget.diagnosis._id;
    setRenameTarget(null);
    await renameVideo(diagnosisId, value);
  };

  const handleDelete = (item: VideoListItem) => {
    Alert.alert(
      t("diag.deleteVideoTitle"),
      t("diag.deleteVideoBody", {
        name: getDisplayName(item, language),
      }),
      [
        { text: t("diag.cancel"), style: "cancel" },
        {
          text: t("diag.deleteConfirm"),
          style: "destructive",
          onPress: () => {
            deleteVideo(item._id);
          },
        },
      ],
    );
  };

  /**
   * Re-queues a failed / cancelled analysis. The row flips back to "Queued for
   * analysis" immediately, so the poller takes over from there.
   */
  const handleRetry = async (item: VideoListItem) => {
    const ok = await retryVideo(item._id);

    if (!ok) {
      Alert.alert(
        t("diag.retryFailedTitle"),
        t("diag.retryFailedBody"),
      );
    }
  };

  const sections = useMemo(() => {
    const filtered =
      activeFilter === "all"
        ? videos
        : videos.filter(
            (item) => getDateBucket(item.createdAt) === activeFilter,
          );

    const grouped: Record<DateBucket, VideoListItem[]> = {
      today: [],
      yesterday: [],
      last3Days: [],
      last7Days: [],
      older: [],
    };

    filtered.forEach((item) => {
      grouped[getDateBucket(item.createdAt)].push(item);
    });

    return BUCKET_ORDER.filter((bucket) => grouped[bucket].length > 0).map(
      (bucket) => ({
        key: bucket,
        title: t(BUCKET_KEYS[bucket]),
        data: grouped[bucket],
      }),
    );
  }, [videos, activeFilter, t]);

  const filterCategories = useMemo(
    () =>
      FILTERS.map(({ value, labelKey }) => ({
        value,
        label: t(labelKey),
      })),
    [t],
  );

  const hasFilter = activeFilter !== "all";

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <Header />
        <View style={styles.filters}>
          <CategoryFilterList
            categories={filterCategories}
            active={activeFilter}
            onChange={setActiveFilter}
            accessibilityLabel={t("diag.filterByDate")}
          />
        </View>
        <View style={{ paddingBottom: tabBarHeight }}>
          <DiagnosisListSkeleton />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <Header />
      <View style={styles.filters}>
        <CategoryFilterList
          categories={filterCategories}
          active={activeFilter}
          onChange={setActiveFilter}
          accessibilityLabel={t("diag.filterByDate")}
        />
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <DiagnosisItem
            item={item}
            onPress={handleItemPress}
            onRename={handleOpenRename}
            onDelete={handleDelete}
            onRetry={handleRetry}
            onOpenMenu={handleOpenMenu}
          />
        )}
        renderSectionHeader={({ section }) => (
          <SectionHeader title={section.title} count={section.data.length} />
        )}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={[
          sections.length === 0 ? styles.listEmpty : styles.list,
          { paddingBottom: tabBarHeight + spacing.xl },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refresh}
            tintColor={colors.green}
            colors={[colors.green]}
          />
        }
        onEndReached={hasMore && activeFilter === "all" ? loadMore : undefined}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          <EmptyState onRecord={handleRecord} hasFilter={hasFilter} />
        }
        ListFooterComponent={
          hasMore && activeFilter === "all" ? (
            <View style={styles.footer}>
              <ActivityIndicator color={colors.textMuted} />
            </View>
          ) : undefined
        }
        showsVerticalScrollIndicator={false}
        SectionSeparatorComponent={() => (
          <View style={styles.sectionSeparator} />
        )}
      />

      <ActionSheet
        item={menuTarget}
        onClose={() => setMenuTarget(null)}
        onRename={handleOpenRename}
        onDelete={handleDelete}
        onRetry={handleRetry}
      />

      <RenameModal
        visible={!!renameTarget}
        initialValue={
          renameTarget
            ? (renameTarget.diagnosis?.diagnosisName ??
              getDisplayName(renameTarget, language))
            : ""
        }
        onCancel={() => setRenameTarget(null)}
        onSubmit={handleSubmitRename}
      />
    </SafeAreaView>
  );
};

// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.white,
  },

  // Header
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: colors.white,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    letterSpacing: -0.6,
  },
  headerSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },

  // Filters (chips themselves come from the shared CategoryFilterList)
  filters: {
    paddingBottom: spacing.md,
  },

  // Section header
  sectionHeader: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xs,
    backgroundColor: colors.white,
  },
  sectionHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.textMuted,
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  sectionCountContainer: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
    justifyContent: "center",
    alignItems: "center",
  },
  sectionCount: {
    fontSize: 10,
    fontWeight: "600",
    color: colors.textMuted,
  },

  // List
  list: {
    paddingBottom: spacing.xl,
  },
  listEmpty: {
    flexGrow: 1,
  },
  sectionSeparator: {
    height: spacing.sm,
  },

  // Swipeable wrapper
  swipeWrapper: {
    marginHorizontal: spacing.xl,
    marginVertical: spacing.xs,
    borderRadius: radii.md,
    overflow: "hidden",
    backgroundColor: colors.white,
  },
  // Rows still in the pipeline: no swipe actions.
  staticWrapper: {
    marginHorizontal: spacing.xl,
    marginVertical: spacing.xs,
    borderRadius: radii.md,
    overflow: "hidden",
    backgroundColor: colors.white,
  },
  swipeContent: {
    backgroundColor: colors.white,
    borderRadius: radii.md,
    overflow: "hidden",
  },
  actionsContainer: {
    ...StyleSheet.absoluteFill,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  action: {
    width: ACTION_WIDTH,
    justifyContent: "center",
    alignItems: "center",
  },

  // Item
  item: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.white,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  thumbnail: {
    width: 42,
    height: 42,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
    overflow: "hidden",
  },
  thumbnailImage: {
    width: "100%",
    height: "100%",
  },
  content: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  subtitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    flexShrink: 0,
  },
  subtitle: {
    flex: 1,
    fontSize: 12,
    color: colors.textMuted,
  },
  meta: {
    fontSize: 11,
    color: colors.textMuted,
  },

  // Trailing
  trailing: {
    width: 58,
    alignItems: "flex-end",
    justifyContent: "center",
    flexShrink: 0,
  },
  spinner: {
    fontSize: 18,
    color: colors.textMuted,
  },
  confidenceContainer: {
    alignItems: "flex-end",
  },
  percent: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.green,
  },
  confidenceLabel: {
    fontSize: 8,
    color: colors.textMuted,
    marginTop: 1,
  },

  // Empty
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.xxxl,
    paddingBottom: spacing.xxxl,
  },
  emptyIconContainer: {
    width: 60,
    height: 60,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  emptyText: {
    maxWidth: 280,
    fontSize: 13,
    color: colors.textMuted,
    textAlign: "center",
    marginBottom: spacing.lg,
    lineHeight: 19,
  },
  emptyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.lime,
    paddingHorizontal: spacing.xxl,
    height: 46,
    borderRadius: radii.pill,
  },
  emptyButtonText: {
    color: colors.forest,
    fontSize: 15,
    fontWeight: "700",
  },

  // Footer
  footer: {
    paddingVertical: spacing.md,
  },

  // Modal backdrop
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.backdrop,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.xxxl,
  },

  // Rename modal
  modalCard: {
    width: "100%",
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    padding: spacing.xl,
    gap: spacing.md,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 14,
    color: colors.text,
    backgroundColor: colors.white,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: spacing.sm,
  },
  modalButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
  },
  modalButtonGhost: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  modalButtonGhostText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textMuted,
  },
  modalButtonPrimary: {
    backgroundColor: colors.lime,
  },
  modalButtonPrimaryText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.forest,
  },

  // Action sheet
  sheetCard: {
    width: "100%",
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  sheetTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textMuted,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  sheetAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  sheetActionText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.text,
  },
  sheetActionTextDanger: {
    color: colors.danger,
  },
  sheetDivider: {
    height: 1,
    backgroundColor: colors.borderStrong,
    marginHorizontal: spacing.lg,
  },

  skeletonList: {
    paddingBottom: spacing.xl,
  },

  skeletonItem: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginHorizontal: spacing.xl,
    marginVertical: spacing.xs,
    gap: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
  },

  skeletonContent: {
    flex: 1,
    minWidth: 0,
    gap: 7,
  },

  skeletonTrailing: {
    width: 58,
    alignItems: "flex-end",
    gap: 5,
  },
});
