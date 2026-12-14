import mongoose, { Schema, type HydratedDocument, type Model } from "mongoose";
import type { IAnnouncement } from "./announcement.types.js";

const announcementSchema = new Schema<IAnnouncement>(
  {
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
    status: {
      type: String,
      enum: ["draft", "scheduled", "published"] as const,
      default: "draft",
      index: true,
    },
    scheduledAt: {
      type: Date,
      default: null,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: String,
      required: true,
      index: true,
    },
    createdByName: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
    collection: "announcements",
    versionKey: false,
  },
);

// The hourly scheduler looks exactly for due, not-yet-published rows.
announcementSchema.index({ status: 1, scheduledAt: 1 });
announcementSchema.index({ createdAt: -1 });

export type AnnouncementDocument = HydratedDocument<IAnnouncement>;

export const AnnouncementModel: Model<IAnnouncement> = mongoose.model(
  "Announcement",
  announcementSchema,
);
