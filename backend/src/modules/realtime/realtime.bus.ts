import { EventEmitter } from "node:events";

import { VIDEO_UPDATED_EVENT } from "./realtime.types.js";
import type { RealtimeVideoEvent } from "./realtime.types.js";

type VideoUpdateListener = (event: RealtimeVideoEvent) => void;

const bus = new EventEmitter();
bus.setMaxListeners(20);

let attached = false;

/** Mark the API process as the Socket.IO owner. */
export function markRealtimeAttached(): void {
  attached = true;
}

/** Called when the HTTP server closes so a later attach can start cleanly. */
export function markRealtimeDetached(): void {
  attached = false;
}

/** True only in the process that owns the Socket.IO server. */
export function isRealtimeAttached(): boolean {
  return attached;
}

/** Fan out an event inside the current process. */
export function publishLocalVideoUpdate(event: RealtimeVideoEvent): void {
  bus.emit(VIDEO_UPDATED_EVENT, event);
}

/** Subscribe the Socket.IO server to in-process video updates. */
export function subscribeToVideoUpdates(
  listener: VideoUpdateListener,
): () => void {
  bus.on(VIDEO_UPDATED_EVENT, listener);

  return () => {
    bus.off(VIDEO_UPDATED_EVENT, listener);
  };
}
