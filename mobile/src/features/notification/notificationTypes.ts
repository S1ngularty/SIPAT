export type NotificationType = "announcement" | "analysis" | "system";

export type NotificationAnalysisStatus = "completed" | "failed";

/** Routing hints sent by the backend alongside a notification. */
export interface NotificationData {
  /** Video that was analyzed. */
  videoId?: string;
  /** Diagnosis produced by a completed analysis (the detail screen's key). */
  diagnosisId?: string;
  /** Announcement opened by the in-app modal. */
  announcementId?: string;
  /** Result of an analysis notification. */
  status?: NotificationAnalysisStatus;
}

/** One inbox row from `GET /api/v1/notifications`. */
export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  data: NotificationData;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationListResult {
  data: AppNotification[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    unread: number;
  };
}
