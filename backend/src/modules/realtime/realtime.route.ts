import { timingSafeEqual } from "node:crypto";
import { Router } from "express";

import { env } from "../../core/configs/env.config.js";
import { publishLocalVideoUpdate } from "./realtime.bus.js";
import { VIDEO_UPDATED_EVENT } from "./realtime.types.js";
import type { RealtimeVideoEvent } from "./realtime.types.js";

const router = Router();

const VIDEO_STATUSES = new Set<RealtimeVideoEvent["status"]>([
  "pending_upload",
  "uploaded",
  "processing",
  "completed",
  "failed",
  "cancelled",
]);

function isVideoStatus(value: unknown): value is RealtimeVideoEvent["status"] {
  return (
    typeof value === "string" &&
    VIDEO_STATUSES.has(value as RealtimeVideoEvent["status"])
  );
}

function isLoopback(address: string | undefined): boolean {
  return (
    address === "127.0.0.1" ||
    address === "::1" ||
    address === "::ffff:127.0.0.1"
  );
}

function safeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) {
    return false;
  }

  return timingSafeEqual(Buffer.from(left), Buffer.from(right));
}

function isAuthorized(
  remoteAddress: string | undefined,
  headerSecret: string | undefined,
): boolean {
  if (env.internal.secret) {
    return headerSecret ? safeEqual(headerSecret, env.internal.secret) : false;
  }

  return isLoopback(remoteAddress);
}

/**
 * Worker-to-API bridge for realtime events.
 *
 * Socket.IO lives in the API process, while AI processing runs in `worker.ts`.
 * The worker forwards lightweight events here over HTTP instead of using a
 * Redis pub/sub channel. Without `INTERNAL_API_SECRET`, only loopback callers
 * are accepted. Set the secret when the worker is on another host/container.
 */
router.post("/video-updated", (req, res) => {
  if (
    !isAuthorized(
      req.socket.remoteAddress,
      req.header("x-internal-secret"),
    )
  ) {
    res.status(403).json({ message: "Forbidden" });
    return;
  }

  const body = req.body as Partial<RealtimeVideoEvent> | undefined;

  if (
    body?.type !== VIDEO_UPDATED_EVENT ||
    typeof body.videoId !== "string" ||
    !body.videoId.trim() ||
    !isVideoStatus(body.status)
  ) {
    res.status(400).json({ message: "Invalid realtime video update" });
    return;
  }

  publishLocalVideoUpdate({
    type: VIDEO_UPDATED_EVENT,
    videoId: body.videoId.trim(),
    status: body.status,
    occurredAt:
      typeof body.occurredAt === "string" && body.occurredAt
        ? body.occurredAt
        : new Date().toISOString(),
  });

  res.status(202).json({ success: true });
});

export default router;
