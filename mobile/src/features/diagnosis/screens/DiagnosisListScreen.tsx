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
import { Swing } from "react-native-animated-spinkit";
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
import {
  useTranslation,
  translate,
  getCropLabel,
  type TranslationKey,
} from "../../../i18n";
import type { Language } from "../../../i18n/types";

// ==========================================
// CONSTANTS
// ==========================================

const ICON_STROKE = 1.7;
const ACTION_WIDTH = 76;
const RIPPLE_SIZE = 300;
const RIPPLE_DURATION = 450;

const STATUS_COLORS = {
  completed: {
    background: "#E8F3EA",
    text: "#28633D",
  },
  processing: {
    background: "#FFF3D9",
    text: "#946200",
  },
  failed: {
    background: "#FCE8E8",
    text: "#B42318",
  },
  neutral: {
    background: "#EEEEEE",
    text: "#666666",
  },
};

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

  if (Number.isNaN(date.getTime())) return "";

  const diffMs = Math.max(0, Date.now() - date.getTime());
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return translate(language, "common.justNow");

  if (diffMins < 60) {
    return translate(language, "common.minutesAgo", {
      count: diffMins,
    });
  }

  if (diffHours < 24) {
    return translate(language, "common.hoursAgo", {
      count: diffHours,
    });
  }

  if (diffDays < 7) {
    return translate(language, "common.daysAgo", {
      count: diffDays,
    });
  }

  return date.toLocaleDateString();
};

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

  if (Number.isNaN(date.getTime())) return "older";

  const now = new Date();

  const dateOrdinal = Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );

  const todayOrdinal = Date.UTC(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );

  const daysAgo = Math.floor((todayOrdinal - dateOrdinal) / 86400000);

  if (daysAgo <= 0) return "today";
  if (daysAgo === 1) return "yesterday";
  if (daysAgo <= 2) return "last3Days";
  if (daysAgo <= 6) return "last7Days";

  return "older";
};

const getStatusColors = (status: VideoListItem["status"]) => {
  switch (status) {
    case "completed":
      return STATUS_COLORS.completed;

    case "pending_upload":
    case "uploaded":
    case "processing":
      return STATUS_COLORS.processing;

    case "failed":
    case "cancelled":
      return STATUS_COLORS.failed;

    default:
      return STATUS_COLORS.neutral;
  }
};

// ==========================================
// SKELETON
// ==========================================

const DiagnosisItemSkeleton: React.FC = () => (
  <View style={styles.skeletonItem}>
    <Skeleton width={68} height={68} borderRadius={radii.md} />

    <View style={styles.skeletonContent}>
      <Skeleton width="75%" height={16} borderRadius={4} />
      <Skeleton width="90%" height={12} borderRadius={4} />
      <Skeleton width="45%" height={10} borderRadius={4} />
    </View>

    <View style={styles.skeletonTrailing}>
      <Skeleton width={38} height={16} borderRadius={4} />
      <Skeleton width={48} height={10} borderRadius={4} />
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

const FILTERS: {
  value: FilterValue;
  labelKey: TranslationKey;
}[] = [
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

interface RippleProps {
  x: number;
  y: number;
  onDone: () => void;
}

const Ripple: React.FC<RippleProps> = ({ x, y, onDone }) => {
  const progress = useSharedValue(0);
  const opacity = useSharedValue(0.12);

  React.useEffect(() => {
    progress.value = withTiming(
      1,
      {
        duration: RIPPLE_DURATION,
        easing: Easing.out(Easing.quad),
      },
      (finished) => {
        if (finished) {
          scheduleOnRN(onDone);
        }
      },
    );

    opacity.value = withTiming(0, {
      duration: RIPPLE_DURATION,
      easing: Easing.out(Easing.quad),
    });

    return () => {
      cancelAnimation(progress);
      cancelAnimation(opacity);
    };
  }, [progress, opacity, onDone]);

  const animatedStyle = useAnimatedStyle(() => {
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

  return <Animated.View pointerEvents="none" style={animatedStyle} />;
};

// ==========================================
// SWIPEABLE ROW
// ==========================================

interface SwipeAction {
  key: string;
  label: string;
  icon: React.ReactNode;
  backgroundColor: string;
  onPress: () => void;
}

interface SwipeableProps {
  children: React.ReactNode;
  actions: SwipeAction[];
  onLongPress: () => void;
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
    setRipple({
      x,
      y,
      key: Date.now(),
    });
  };

  const panGesture = Gesture.Pan()
    .activeOffsetX([-8, 8])
    .failOffsetY([-12, 12])
    .onStart(() => {
      startX.value = translateX.value;
    })
    .onUpdate((event) => {
      const next = startX.value + event.translationX;

      if (next > 0) {
        translateX.value = 0;
      } else if (next < -actionsWidth - 30) {
        translateX.value = -actionsWidth - 30;
      } else {
        translateX.value = next;
      }
    })
    .onEnd((event) => {
      const shouldOpen =
        translateX.value < -actionsWidth / 2 || event.velocityX < -500;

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
    .onEnd((event, success) => {
      if (!success) return;

      if (translateX.value < 0) {
        translateX.value = withSpring(0, springConfig);
        scheduleOnRN(showActions, false);
        return;
      }

      if (!onPress) return;

      scheduleOnRN(triggerRipple, event.x, event.y);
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
// DIAGNOSIS ITEM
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

  const needsRetry = status === "failed" || status === "cancelled";

  const isProcessing =
    !hasDiagnosis &&
    (status === "pending_upload" ||
      status === "uploaded" ||
      status === "processing");

  const statusColors = getStatusColors(status);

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

  const getStatusText = (): string => {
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
          <Video size={23} color={colors.textMuted} strokeWidth={ICON_STROKE} />
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1} ellipsizeMode="middle">
          {getDisplayName(item, language)}
        </Text>

        {hasDiagnosis && topFinding ? (
          <Text style={styles.diagnosisInfo} numberOfLines={2}>
            {getCropLabel(language, topFinding.crop)}
            {" · "}
            {topFinding.condition}
          </Text>
        ) : null}

        <View
          style={[
            styles.statusTag,
            { backgroundColor: statusColors.background },
          ]}
        >
          <Text
            style={[styles.statusText, { color: statusColors.text }]}
            numberOfLines={1}
          >
            {getStatusText()}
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

        {isProcessing && <Swing size={25} color="#946200" />}
      </View>
    </View>
  );

  const actions: SwipeAction[] = [];

  if (hasDiagnosis) {
    actions.push({
      key: "rename",
      label: t("diag.renameAction"),
      backgroundColor: "#E8F3EA",
      icon: <Pencil size={21} color="#28633D" strokeWidth={ICON_STROKE} />,
      onPress: () => onRename(item),
    });
  }

  if (needsRetry) {
    actions.push({
      key: "retry",
      label: t("diag.retryAnalysis"),
      backgroundColor: "#FFF3D9",
      icon: <RotateCcw size={21} color="#946200" strokeWidth={ICON_STROKE} />,
      onPress: () => onRetry(item),
    });
  }

  if (actions.length > 0) {
    actions.push({
      key: "delete",
      label: t("diag.deleteVideo"),
      backgroundColor: "#FCE8E8",
      icon: <Trash2 size={21} color="#B42318" strokeWidth={ICON_STROKE} />,
      onPress: () => onDelete(item),
    });
  }

  if (actions.length === 0) {
    return <View style={styles.staticWrapper}>{content}</View>;
  }

  return (
    <SwipeableRow
      actions={actions}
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
    <Text style={styles.sectionTitle}>{title}</Text>

    <View style={styles.sectionCountContainer}>
      <Text style={styles.sectionCount}>{count}</Text>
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
    if (visible) {
      setValue(initialValue);
    }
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
            selectionColor="#28633D"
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
              style={[
                styles.modalButton,
                styles.modalButtonPrimary,
                !value.trim() && styles.modalButtonDisabled,
              ]}
              onPress={() => onSubmit(value.trim())}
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
// ACTION SHEET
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
              <RotateCcw size={18} color="#946200" strokeWidth={ICON_STROKE} />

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
            <Trash2 size={18} color="#B42318" strokeWidth={ICON_STROKE} />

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
          <Search size={25} color="#28633D" strokeWidth={1.8} />
        ) : (
          <Leaf size={25} color="#28633D" strokeWidth={1.8} />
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
        <ScanLine size={18} color="#FFFFFF" strokeWidth={2} />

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
  } = useVideoList({
    enabled: !isOffline,
  });

  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");

  const [menuTarget, setMenuTarget] = useState<VideoListItem | null>(null);

  const [renameTarget, setRenameTarget] = useState<VideoListItem | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!isOffline) {
        reload();
      }
    }, [isOffline, reload]),
  );

  const handleItemPress = (item: VideoListItem) => {
    if (!item.diagnosis) return;

    navigation.getParent()?.navigate("DiagnosisDetail", {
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
        {
          text: t("diag.cancel"),
          style: "cancel",
        },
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

  const handleRetry = async (item: VideoListItem) => {
    const ok = await retryVideo(item._id);

    if (!ok) {
      Alert.alert(t("diag.retryFailedTitle"), t("diag.retryFailedBody"));
    }
  };

  const sections = useMemo(() => {
    const grouped: Record<DateBucket, VideoListItem[]> = {
      today: [],
      yesterday: [],
      last3Days: [],
      last7Days: [],
      older: [],
    };

    videos.forEach((item) => {
      const bucket = getDateBucket(item.createdAt);

      if (activeFilter === "all" || activeFilter === bucket) {
        grouped[bucket].push(item);
      }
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

        <View
          style={{
            paddingBottom: tabBarHeight,
          }}
        >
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
        ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
        renderSectionHeader={({ section }) => (
          <SectionHeader title={section.title} count={section.data.length} />
        )}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={[
          sections.length === 0 ? styles.listEmpty : styles.list,
          {
            paddingBottom: tabBarHeight + spacing.xl,
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refresh}
            tintColor="#28633D"
            colors={["#28633D"]}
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
              <ActivityIndicator color="#28633D" />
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
    backgroundColor: "#FFFFFF",
  },

  // Header
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    backgroundColor: "#FFFFFF",
  },

  headerTitle: {
    fontSize: 25,
    fontWeight: "700",
    color: "#202B24",
    letterSpacing: -0.7,
  },

  headerSubtitle: {
    fontSize: 13,
    color: "#7B847E",
    marginTop: spacing.xs,
  },

  // Filters
  filters: {
    paddingBottom: spacing.sm,
    backgroundColor: "#FFFFFF",
  },

  // Section headers
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: "#FFFFFF",
  },

  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: "#78827B",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },

  sectionCountContainer: {
    minWidth: 21,
    height: 21,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.sm,
    backgroundColor: "#F0F2F0",
    justifyContent: "center",
    alignItems: "center",
  },

  sectionCount: {
    fontSize: 10,
    fontWeight: "700",
    color: "#59645C",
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
    marginVertical: 3,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    borderRadius: radii.md,
  },

  staticWrapper: {
    marginHorizontal: spacing.xl,
    marginVertical: 3,
    backgroundColor: "#FFFFFF",
    borderRadius: radii.md,
  },

  swipeContent: {
    backgroundColor: "#FFFFFF",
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

  // Diagnosis item
  item: {
    minHeight: 100,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.md,
    backgroundColor: "#FFFFFF",
    gap: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E9ECE9",
  },

  thumbnail: {
    width: 68,
    height: 68,
    borderRadius: radii.md,
    backgroundColor: "#F0F2F0",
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
    justifyContent: "center",
    gap: 5,
  },

  title: {
    fontSize: 15,
    fontWeight: "700",
    color: "#202B24",
    letterSpacing: -0.2,
  },

  diagnosisInfo: {
    fontSize: 12,
    fontWeight: "500",
    color: "#59645C",
    lineHeight: 17,
  },

  // Status
  statusTag: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },

  statusText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.1,
  },

  meta: {
    fontSize: 11,
    color: "#89918B",
  },

  // Trailing
  trailing: {
    width: 55,
    alignItems: "flex-end",
    justifyContent: "center",
    flexShrink: 0,
  },

  confidenceContainer: {
    alignItems: "flex-end",
  },

  percent: {
    fontSize: 17,
    fontWeight: "800",
    color: "#28633D",
    letterSpacing: -0.5,
  },

  confidenceLabel: {
    fontSize: 9,
    fontWeight: "600",
    color: "#89918B",
    marginTop: 2,
  },

  itemSeparator: {
    height: 0.8,
    backgroundColor: "#E5EAE6",
    marginHorizontal: spacing.xl,
  },

  // Empty state
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.xxxl,
    paddingBottom: spacing.xxxl,
  },

  emptyIconContainer: {
    width: 58,
    height: 58,
    borderRadius: radii.pill,
    backgroundColor: "#E8F3EA",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#202B24",
    marginBottom: spacing.xs,
  },

  emptyText: {
    maxWidth: 280,
    fontSize: 13,
    color: "#7B847E",
    textAlign: "center",
    marginBottom: spacing.lg,
    lineHeight: 19,
  },

  emptyButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: "#28633D",
    paddingHorizontal: spacing.xxl,
    height: 46,
    borderRadius: radii.md,
  },

  emptyButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  // Footer
  footer: {
    paddingVertical: spacing.md,
  },

  // Modal backdrop
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(20, 30, 23, 0.45)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.xxxl,
  },

  // Rename modal
  modalCard: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: radii.lg,
    padding: spacing.xl,
    gap: spacing.md,
  },

  modalTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#202B24",
  },

  modalInput: {
    borderWidth: 1,
    borderColor: "#DDE3DE",
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 14,
    color: "#202B24",
    backgroundColor: "#FAFBFA",
  },

  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },

  modalButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
  },

  modalButtonGhost: {
    backgroundColor: "#F1F3F1",
  },

  modalButtonGhostText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#59645C",
  },

  modalButtonPrimary: {
    backgroundColor: "#28633D",
  },

  modalButtonDisabled: {
    opacity: 0.45,
  },

  modalButtonPrimaryText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  // Action sheet
  sheetCard: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: radii.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
  },

  sheetTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#89918B",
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
    fontWeight: "600",
    color: "#202B24",
  },

  sheetActionTextDanger: {
    color: "#B42318",
  },

  sheetDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#E5E9E5",
    marginHorizontal: spacing.lg,
  },

  // Skeleton
  skeletonList: {
    paddingBottom: spacing.xl,
  },

  skeletonItem: {
    minHeight: 100,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.md,
    marginHorizontal: spacing.xl,
    marginVertical: 3,
    gap: spacing.md,
    backgroundColor: "#FFFFFF",
  },

  skeletonContent: {
    flex: 1,
    minWidth: 0,
    gap: 8,
  },

  skeletonTrailing: {
    width: 55,
    alignItems: "flex-end",
    gap: 5,
  },
});
