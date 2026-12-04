import type {
  TrackResult,
  VideoListItem,
} from "../../diagnosis/diagnosisTypes";
import { translate } from "../../../i18n/translate";
import { getCropLabel } from "../../../i18n/translate";
import type { Language } from "../../../i18n/types";

export type StatusTone = "success" | "warning" | "danger" | "neutral";

/** Highest-confidence detection in a video's diagnosis, or null when it has none. */
export const getTopFinding = (item: VideoListItem): TrackResult | null => {
  const results = item.diagnosis?.results ?? [];
  if (results.length === 0) return null;

  return results.reduce((best, current) =>
    current.confidence > best.confidence ? current : best,
  );
};

/** Human-readable title: the saved name, the detected crop, or the file name. */
export const getDiagnosisTitle = (
  item: VideoListItem,
  language: Language = "tl",
): string => {
  const named = item.diagnosis?.diagnosisName?.trim();
  if (named) return named;

  const crop = getTopFinding(item)?.crop?.trim();
  if (crop) return getCropLabel(language, crop);

  return item.originalFileName || translate(language, "diag.untitledVideo");
};

/** Short condition/status line shown under the title. */
export const getDiagnosisSubtitle = (
  item: VideoListItem,
  language: Language = "tl",
): string => {
  const status = item.status;

  if (status === "completed") {
    const top = getTopFinding(item);
    return top ? top.condition : translate(language, "diag.analysisComplete");
  }

  switch (status) {
    case "pending_upload":
      return translate(language, "diag.waitingUpload");
    case "uploaded":
      return translate(language, "diag.queuedAnalysis");
    case "processing":
      return translate(language, "diag.analyzingVideo");
    case "failed":
      return translate(language, "diag.analysisFailed");
    case "cancelled":
      return translate(language, "diag.analysisCancelled");
    default:
      return translate(language, "diag.unknownStatus");
  }
};

export const isProcessing = (item: VideoListItem): boolean => {
  const status = item.status;
  return (
    status === "processing" ||
    status === "uploaded" ||
    status === "pending_upload"
  );
};

export const getStatusTone = (item: VideoListItem): StatusTone => {
  const status = item.status;
  if (status === "completed") return "success";
  if (status === "failed") return "danger";
  if (status === "cancelled") return "warning";
  if (status) return "warning";
  return "neutral";
};

export const formatRelativeTime = (
  dateString?: string,
  language: Language = "tl",
): string => {
  if (!dateString) return "";

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";

  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return translate(language, "common.justNow");
  if (diffMins < 60)
    return translate(language, "common.minutesAgo", { count: diffMins });
  if (diffHours < 24)
    return translate(language, "common.hoursAgo", { count: diffHours });
  if (diffDays < 7)
    return translate(language, "common.daysAgo", { count: diffDays });

  return date.toLocaleDateString(language === "en" ? "en-US" : "fil-PH");
};

export type DateBucket = "today" | "yesterday" | "last7Days" | "older";

export const getDateBucket = (dateString?: string): DateBucket => {
  if (!dateString) return "older";

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "older";

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();

  const ts = date.getTime();
  const startOfYesterday = startOfToday - 86400000;
  const startOf7DaysAgo = startOfToday - 6 * 86400000;

  if (ts >= startOfToday) return "today";
  if (ts >= startOfYesterday) return "yesterday";
  if (ts >= startOf7DaysAgo) return "last7Days";
  return "older";
};
