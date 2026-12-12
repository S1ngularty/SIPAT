import mongoose, { Schema, type HydratedDocument, type Model } from "mongoose";
import type { INotification } from "./notification.types.js";

/**
 * Routing hints for the mobile app. `_id: false` keeps the stored shape equal to
 * the plain `NotificationData` interface.
 */
const notificationDataSchema = new Schema<INotification["data"]>(
  {
    videoId: { type: String, trim: true },
    diagnosisId: { type: String, trim: true },
    announcementId: { type: String, trim: true },
    status: {
      type: String,
      enum: ["completed", "failed"],
    },
  },
  { _id: false },
);

const notificationSchema = new Schema<INotification>(
  {
    // Clerk id, not the Mongo `_id`: videos and diagnoses are already keyed by
    // the Clerk id, so this needs no extra lookup.
    userId: {
      type: String,
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["announcement", "analysis", "system"] as const,
      default: "system",
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    body: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    data: {
      type: notificationDataSchema,
      default: {},
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    readAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "notifications",
    versionKey: false,
  },
);

// Feed + filter queries, all scoped to one user.
notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, type: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, isRead: 1 });

export type NotificationDocument = HydratedDocument<INotification>;

export const NotificationModel: Model<INotification> = mongoose.model(
  "Notification",
  notificationSchema,
);
