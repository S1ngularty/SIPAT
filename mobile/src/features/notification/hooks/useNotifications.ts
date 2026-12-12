import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@clerk/expo";

import { notificationApi } from "../notificationApi";
import type { AppNotification } from "../notificationTypes";

const PAGE_SIZE = 20;

/** Chips shown on the notification screen. */
export type NotificationFilter =
  | "all"
  | "unread"
  | "announcement"
  | "analysis";

type UseNotificationsOptions = {
  /** Set false while the device is offline (the inbox needs a session). */
  enabled?: boolean;
  filter?: NotificationFilter;
};

/** Server-side type filter; `unread` is applied on the loaded rows. */
const typeForFilter = (filter: NotificationFilter) =>
  filter === "announcement"
    ? ("announcement" as const)
    : filter === "analysis"
      ? ("analysis" as const)
      : undefined;

export const useNotifications = ({
  enabled = true,
  filter = "all",
}: UseNotificationsOptions = {}) => {
  const { getToken } = useAuth();

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const enabledRef = useRef(enabled);
  const getTokenRef = useRef(getToken);
  // Guards against an older request (previous chip) landing after a newer one.
  const requestIdRef = useRef(0);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    getTokenRef.current = getToken;
  }, [getToken]);

  const type = typeForFilter(filter);

  const fetchPage = useCallback(
    async (pageNum: number, mode: "replace" | "append" | "merge") => {
      if (!enabledRef.current) return;

      const requestId = ++requestIdRef.current;

      try {
        setError(null);

        const token = await getTokenRef.current();
        const result = await notificationApi.list({
          page: pageNum,
          limit: PAGE_SIZE,
          ...(type ? { type } : {}),
          token,
        });

        // A slower response for a filter the user already left is discarded.
        if (requestId !== requestIdRef.current) return;

        setUnreadCount(result.meta.unread);

        setNotifications((prev) => {
          if (mode === "replace") return result.data;
          if (mode === "append") {
            const seen = new Set(prev.map((item) => item.id));
            return [...prev, ...result.data.filter((item) => !seen.has(item.id))];
          }

          // Merge: refresh page 1 in place without dropping scrolled pages.
          const freshIds = new Set(result.data.map((item) => item.id));
          return [
            ...result.data,
            ...prev.filter((item) => !freshIds.has(item.id)),
          ];
        });

        setHasMore(pageNum < result.meta.totalPages);
      } catch (requestError) {
        if (requestId !== requestIdRef.current) return;
        console.error("Failed to load notifications:", requestError);
        setError("load");
      }
    },
    [type],
  );

  // Filter changes reset the list and start from page 1.
  useEffect(() => {
    if (!enabled) {
      setIsLoading(false);
      return;
    }

    setPage(1);
    setIsLoading(true);

    (async () => {
      await fetchPage(1, "replace");
      setIsLoading(false);
    })();
  }, [enabled, fetchPage]);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    setPage(1);
    await fetchPage(1, "replace");
    setIsRefreshing(false);
  }, [fetchPage]);

  /** Silent refresh used on focus / after returning from a detail screen. */
  const reload = useCallback(async () => {
    await fetchPage(1, "merge");
  }, [fetchPage]);

  const loadMore = useCallback(async () => {
    if (!hasMore || isLoading) return;

    const nextPage = page + 1;
    setPage(nextPage);
    await fetchPage(nextPage, "append");
  }, [fetchPage, hasMore, isLoading, page]);

  const markRead = useCallback(async (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === notificationId ? { ...item, isRead: true } : item,
      ),
    );
    setUnreadCount((count) => Math.max(0, count - 1));

    try {
      const token = await getTokenRef.current();
      await notificationApi.markRead(notificationId, token);
    } catch (error) {
      console.error("Failed to mark notification read:", error);
    }
  }, []);

  const markAllRead = useCallback(async () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
    setUnreadCount(0);

    try {
      const token = await getTokenRef.current();
      await notificationApi.markAllRead(token, type);
    } catch (error) {
      console.error("Failed to mark all notifications read:", error);
    }
  }, [type]);

  return {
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
  };
};
