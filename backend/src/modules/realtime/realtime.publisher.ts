import { redis } from "../../infrastructure/redis/redis.client.js";
import {
  REALTIME_CHANNEL,
  VIDEO_UPDATED_EVENT,
} from "./realtime.types.js";
import type { RealtimeVideoEvent } from "./realtime.types.js";
import type { VideoStatus } from "../video/video.types.js";

/**
 * Publish a lightweight status event across processes.
 *
 * The API process owns the Socket.IO server while AI processing runs in the
 * worker process, so Redis pub/sub is the bridge between them.
 */
export function publishVideoUpdate(input: {
  videoId: string;
  status: VideoStatus;
}): void {
  const event: RealtimeVideoEvent = {
    type: VIDEO_UPDATED_EVENT,
    videoId: input.videoId,
    status: input.status,
    occurredAt: new Date().toISOString(),
  };

  try {
    redis
      .publish(REALTIME_CHANNEL, JSON.stringify(event))
      .catch((error: unknown) => {
        console.error("Failed to publish realtime video update:", error);
      });
  } catch (error) {
    console.error("Failed to publish realtime video update:", error);
  }
}
