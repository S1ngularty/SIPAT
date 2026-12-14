import cron, { type ScheduledTask } from "node-cron";

import { announcementService } from "../../modules/announcement/index.js";

/**
 * Top of every hour: publish every scheduled announcement whose time is due.
 * Override with `ANNOUNCEMENT_CRON` (e.g. for tests) and
 * `ANNOUNCEMENT_CRON_TZ`.
 */
const CRON_EXPRESSION = process.env.ANNOUNCEMENT_CRON?.trim() || "0 * * * *";
const CRON_TIMEZONE = process.env.ANNOUNCEMENT_CRON_TZ?.trim() || "Asia/Manila";

let task: ScheduledTask | null = null;

async function publishDueAnnouncements(): Promise<void> {
  try {
    const published = await announcementService.publishDue();

    if (published.length > 0) {
      console.log(
        `Announcement scheduler published ${published.length} announcement(s).`,
      );
    }
  } catch (error) {
    console.error("Announcement scheduler run failed:", error);
  }
}

/**
 * Register the hourly announcement check. Safe to call once per process; the
 * API process owns it, matching the single Socket.IO owner.
 */
export function startAnnouncementScheduler(): ScheduledTask {
  if (task) return task;

  task = cron.schedule(CRON_EXPRESSION, publishDueAnnouncements, {
    timezone: CRON_TIMEZONE,
    name: "announcement-scheduler",
    noOverlap: true,
  });

  console.log(
    `Announcement scheduler started (${CRON_EXPRESSION}, ${CRON_TIMEZONE}).`,
  );

  // Catch up immediately on boot instead of waiting for the next hour, so a
  // restart never leaves a due announcement undelivered.
  void publishDueAnnouncements();

  return task;
}

/** Stop the scheduler (used on graceful shutdown / tests). */
export async function stopAnnouncementScheduler(): Promise<void> {
  if (!task) return;

  await task.stop();
  task = null;
}
