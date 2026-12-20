import {
  closeEditor,
  deleteFile,
  isValidFile,
  showEditor,
  type EditorOptions,
} from "react-native-video-trim";
import VideoTrim from "react-native-video-trim";

import { MAX_VIDEO_DURATION_MS } from "../constants";

export type TrimOutcome =
  | { status: "trimmed"; uri: string; durationMs: number }
  | { status: "cancelled" }
  | { status: "failed"; message?: string };

type PendingTrim = {
  resolve: (outcome: TrimOutcome) => void;
};

/**
 * The native editor is a single global screen, so only one trim can be in
 * flight at a time. A single set of listeners is attached lazily for the whole
 * JS session and routes events to the current request — subscriptions are
 * never added per attempt, so repeated trims cannot leak listeners or slow the
 * app down over time.
 */
let pendingTrim: PendingTrim | null = null;
let editorOpen = false;
let listenersReady = false;

const deleteTrimOutput = (uri: string) => {
  // The library's own deleteFile expects the path it produced (no scheme on
  // Android, file:// on iOS). Strip a leading file:// so both work.
  let nativePath = uri;
  if (uri.startsWith("file://")) {
    const raw = uri.slice("file://".length);
    try {
      nativePath = decodeURIComponent(raw);
    } catch {
      nativePath = raw;
    }
  }

  // Files produced by the library live in its own output directories.
  void deleteFile(nativePath).catch((error) => {
    console.error("Failed to delete a trimmed video:", error);
  });
};

/** Removes a trimmed output the app decided not to use. */
export function discardTrimmedVideo(uri: string) {
  deleteTrimOutput(uri);
}

/**
 * Android's editor reports a raw absolute path, while iOS reports a `file://`
 * URL. The rest of the app (expo-video, thumbnailer, file-system, uploader)
 * expects a URI, so normalize the Android form.
 */
const toFileUri = (uri: string) =>
  /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(uri)
    ? uri
    : `file://${uri.startsWith("/") ? "" : "/"}${uri}`;

const settle = (outcome: TrimOutcome) => {
  const active = pendingTrim;
  pendingTrim = null;
  active?.resolve(outcome);
};

const ensureListeners = () => {
  if (listenersReady) return;
  listenersReady = true;

  VideoTrim.onShow(() => {
    editorOpen = true;
  });

  VideoTrim.onFinishTrimming((event) => {
    if (!pendingTrim) {
      // Nobody is waiting for this output (e.g. the screen went away mid-trim);
      // drop it instead of letting files accumulate in app storage.
      deleteTrimOutput(event.outputPath);
      return;
    }

    settle({
      status: "trimmed",
      uri: toFileUri(event.outputPath),
      durationMs: event.duration,
    });
  });

  VideoTrim.onCancel(() => settle({ status: "cancelled" }));
  VideoTrim.onCancelTrimming(() => settle({ status: "cancelled" }));

  VideoTrim.onError((event) => {
    console.error("Video trim error:", event.errorCode, event.message);
    settle({ status: "failed", message: event.message });
  });

  VideoTrim.onHide(() => {
    editorOpen = false;
    // Covers dismissing the editor without tapping the cancel button (e.g. an
    // iOS swipe-down or a back gesture). A no-op if the request already settled.
    settle({ status: "cancelled" });
  });
};

/** Reads the clip duration in milliseconds; `null` when it cannot be read. */
export async function getVideoDurationMs(uri: string): Promise<number | null> {
  try {
    const { isValid, duration } = await isValidFile(uri);

    if (!isValid || !Number.isFinite(duration) || duration <= 0) return null;

    return duration;
  } catch (error) {
    console.error("Failed to read video duration:", error);
    return null;
  }
}

/**
 * True when a clip is longer than the 15-second cap.
 *
 * `durationHintMs` (from the image picker) avoids an extra native probe. If the
 * duration cannot be determined at all we return `false` and let the preview
 * surface any playback problem instead of blocking the user.
 */
export async function exceedsMaxDuration(
  uri: string,
  durationHintMs?: number | null,
): Promise<boolean> {
  const durationMs =
    typeof durationHintMs === "number" && durationHintMs > 0
      ? durationHintMs
      : await getVideoDurationMs(uri);

  if (durationMs == null) return false;

  return durationMs > MAX_VIDEO_DURATION_MS;
}

/**
 * Opens the native trim editor, capped at 15 seconds.
 *
 * Resolves with the trimmed output path, or `cancelled` / `failed` if the user
 * backs out or trimming errors. Precise trimming is forced on so the exported
 * clip is frame-accurate (stream copy can overshoot on keyframes and exceed the
 * cap).
 */
export function trimVideoToMaxDuration(
  uri: string,
  options: EditorOptions = {},
): Promise<TrimOutcome> {
  if (pendingTrim || editorOpen) {
    return Promise.resolve({
      status: "failed",
      message: "The trim editor is already open",
    });
  }

  ensureListeners();

  return new Promise<TrimOutcome>((resolve) => {
    pendingTrim = { resolve };
    editorOpen = true;

    try {
      showEditor(uri, {
        ...options,
        maxDuration: MAX_VIDEO_DURATION_MS,
        enablePreciseTrimming: true,
      });
    } catch (error) {
      editorOpen = false;
      settle({
        status: "failed",
        message: error instanceof Error ? error.message : String(error),
      });
    }
  });
}

/** Closes the editor and settles any in-flight trim as cancelled. */
export function closeTrimEditor() {
  if (!pendingTrim && !editorOpen) return;

  try {
    closeEditor();
  } catch (error) {
    console.error("Failed to close the trim editor:", error);
  }

  editorOpen = false;
  settle({ status: "cancelled" });
}
