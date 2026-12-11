import { env } from "../../core/configs/env.config.js";
import {
  isRealtimeAttached,
  publishLocalVideoUpdate,
} from "./realtime.bus.js";
import { VIDEO_UPDATED_EVENT } from "./realtime.types.js";
import type { RealtimeVideoEvent } from "./realtime.types.js";
import type { VideoStatus } from "../video/video.types.js";

/**
 * Publish a lightweight status event.
 *
 * The API process owns the in-memory Socket.IO server, so it fans out locally.
 * The AI worker is a separate process; it forwards the event to the API's
 * loopback-only internal endpoint instead of using Redis pub/sub.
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

  if (isRealtimeAttached()) {
    publishLocalVideoUpdate(event);
    return;
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (env.internal.secret) {
    headers["x-internal-secret"] = env.internal.secret;
  }

  void fetch(`${env.internal.api_url}/internal/realtime/video-updated`, {
    method: "POST",
    headers,
    body: JSON.stringify(event),
    signal: AbortSignal.timeout(5_000),
  })
    .then(async (response) => {
      if (!response.ok) {
        console.error(
          `Failed to forward realtime video update: ${response.status} ${response.statusText}`,
        );
      }

      await response.text();
    })
    .catch((error: unknown) => {
      console.error("Failed to forward realtime video update:", error);
    });
}
