import type { VideoStatus } from "../video/video.types.js";

export const CITY_ADMIN_ROOM = "city-admin";
export const REALTIME_CHANNEL = "sipat:realtime";
export const VIDEO_UPDATED_EVENT = "video.updated";

export type RealtimeVideoEvent = {
  type: "video.updated";
  videoId: string;
  status: VideoStatus;
  occurredAt: string;
};
