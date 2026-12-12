import type { Document, Types } from "mongoose";

/**
 * draft      — saved, not visible to farmers
 * scheduled  — waiting for the hourly scheduler (`scheduledAt` is due)
 * published  — delivered to farmer inboxes (and pushed to devices)
 */
export type AnnouncementStatus = "draft" | "scheduled" | "published";

export interface IAnnouncement extends Document {
  _id: Types.ObjectId;
  title: string;
  body: string;
  status: AnnouncementStatus;
  /** When the hourly scheduler should publish it (required for `scheduled`). */
  scheduledAt?: Date | null;
  /** When it was actually delivered. */
  publishedAt?: Date | null;
  /** Clerk id of the city admin who created it. */
  createdBy: string;
  createdByName?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAnnouncementInput {
  title: string;
  body: string;
  scheduledAt?: Date | null;
}

export interface UpdateAnnouncementInput {
  title?: string;
  body?: string;
  status?: "draft" | "scheduled";
  scheduledAt?: Date | null;
}

export interface AnnouncementFilter {
  status?: AnnouncementStatus;
  search?: string;
}

export interface AnnouncementListOptions {
  page?: number;
  limit?: number;
  filter?: AnnouncementFilter;
}

export interface AnnouncementListResult {
  data: IAnnouncement[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PublishAnnouncementResult {
  announcement: AnnouncementDto;
  /** Farmer inbox rows written by this publish. */
  recipients: number;
}

/** Wire shape returned to the admin workspace. */
export interface AnnouncementDto {
  id: string;
  title: string;
  body: string;
  status: AnnouncementStatus;
  scheduledAt: Date | null;
  publishedAt: Date | null;
  createdBy: string;
  createdByName?: string;
  createdAt: Date;
  updatedAt: Date;
}
