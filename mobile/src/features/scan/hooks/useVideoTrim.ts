import { useCallback, useEffect, useMemo, useRef } from "react";
import type { ImagePickerAsset } from "expo-image-picker";

import showToast from "../../../helper/toast";
import { useTranslation } from "../../../i18n";
import { MAX_VIDEO_DURATION_SECONDS } from "../constants";
import {
  closeTrimEditor,
  discardTrimmedVideo,
  exceedsMaxDuration,
  trimVideoToMaxDuration,
} from "../services/videoTrim";
import { deleteLocalMediaFile } from "../services/videoUpload";

/**
 * Turns a picked gallery video into something the preview can consume.
 *
 * Clips at or under the 15-second cap are returned untouched. Longer clips open
 * the native trim editor first, and only the trimmed copy is handed to the
 * preview. The picked original is a temporary copy in app storage, so it is
 * removed in every branch to keep repeated scans from filling the cache.
 *
 * Returns `null` when the user cancelled/failed; the caller should then stay on
 * the scanner.
 */
export default function useVideoTrim() {
  const { t } = useTranslation();
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      // The scanner can only disappear while the native editor is up through
      // an unexpected navigation; don't leave the editor orphaned.
      closeTrimEditor();
    };
  }, []);

  /** Editor copy is localized once per language change, not per trim. */
  const editorOptions = useMemo(
    () => ({
      headerText: t("scan.trimHeader"),
      cancelButtonText: t("common.cancel"),
      saveButtonText: t("scan.trimSave"),
      trimmingText: t("scan.trimming"),
      // Skip the "are you sure you want to save?" prompt: trimming is the
      // single action this editor exists for.
      enableSaveDialog: false,
      enableCancelDialog: true,
      cancelDialogTitle: t("scan.trimDiscardTitle"),
      cancelDialogMessage: t("scan.trimDiscardBody"),
      cancelDialogCancelText: t("scan.trimKeepEditing"),
      cancelDialogConfirmText: t("scan.trimDiscardConfirm"),
      enableCancelTrimmingDialog: true,
      cancelTrimmingDialogTitle: t("scan.trimAbortTitle"),
      cancelTrimmingDialogMessage: t("scan.trimAbortBody"),
      cancelTrimmingDialogCancelText: t("scan.trimAbortStay"),
      cancelTrimmingDialogConfirmText: t("scan.trimAbortConfirm"),
    }),
    [t],
  );

  const resolveVideoUri = useCallback(
    async (asset: ImagePickerAsset): Promise<string | null> => {
      const needsTrim = await exceedsMaxDuration(asset.uri, asset.duration);

      if (!isMountedRef.current) return null;

      // Short enough: straight to the preview, no extra work.
      if (!needsTrim) return asset.uri;

      showToast(
        "info",
        t("scan.trimTooLongTitle"),
        t("scan.trimTooLongBody", { seconds: MAX_VIDEO_DURATION_SECONDS }),
      );

      const outcome = await trimVideoToMaxDuration(asset.uri, editorOptions);

      // The scanner went away while the editor was open: the result is
      // unreachable, so don't leave it behind.
      if (!isMountedRef.current) {
        if (outcome.status === "trimmed") discardTrimmedVideo(outcome.uri);
        deleteLocalMediaFile(asset.uri);
        return null;
      }

      if (outcome.status === "trimmed") {
        deleteLocalMediaFile(asset.uri);
        return outcome.uri;
      }

      deleteLocalMediaFile(asset.uri);

      if (outcome.status === "failed") {
        showToast(
          "error",
          t("scan.trimFailedTitle"),
          t("scan.trimFailedBody"),
        );
      }

      return null;
    },
    [editorOptions, t],
  );

  return { resolveVideoUri };
}
