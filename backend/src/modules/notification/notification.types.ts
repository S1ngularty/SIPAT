import type { Document, Types } from "mongoose";

/** What a notification is about. */
export type NotificationType = "announcement" | "analysis" | "system";

/** Outcome carried by an `analysis` notification. */
export type NotificationAnalysisStatus = "completed" | "failed";

/**
 * Routing data for the mobile app. Deliberately small: the tap handler only
 * needs to know which screen to open.
 */
export interface NotificationData {
  /** Video that was analyzed (the analysis screen is keyed by its diagnosis). */
  videoId?: string;
  /** Diagnosis created by a completed analysis. */
  diagnosisId?: string;
  /** Announcement opened in the in-app modal. */
  announcementId?: string;
  /** Result of the analysis, so the app can explain a failed run. */
  status?: NotificationAnalysisStatus;
}

export interface INotification extends Document {
  _id: Types.ObjectId;
  /** Clerk id of the recipient — the same id stored on videos/diagnoses. */
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data: NotificationData;
  isRead: boolean;
  readAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: NotificationData;
}

export interface INotificationFilter {
  userId: string;
  type?: NotificationType;
  isRead?: boolean;
}

export interface INotificationListOptions {
  page?: number;
  limit?: number;
  filter: INotificationFilter;
}

export interface INotificationListResult {
  data: INotification[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  unread: number;
}

/** Wire shape returned to the mobile app. */
export interface NotificationDto {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  data: NotificationData;
  isRead: boolean;
  readAt: Date | null;
  createdAt: Date;
}
