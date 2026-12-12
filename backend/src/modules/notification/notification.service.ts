import {
  sendExpoPushMessages,
  type ExpoPushMessage,
} from "../../integrations/push/expo.push.client.js";
import { UserService } from "../user/user.service.js";
import type { IUserAnnouncementRecipient } from "../user/user.types.js";
import { notificationRepository } from "./notification.repository.js";
import type {
  CreateNotificationInput,
  INotification,
  NotificationDto,
  NotificationType,
} from "./notification.types.js";

const toDto = (notification: INotification): NotificationDto => ({
  id: notification._id.toString(),
  type: notification.type,
  title: notification.title,
  body: notification.body,
  data: notification.data ?? {},
  isRead: notification.isRead,
  readAt: notification.readAt ?? null,
  createdAt: notification.createdAt,
});

export class NotificationService {
  /**
   * Persist an in-app notification and, when the user has a device token, send
   * the matching push. Push delivery is best-effort — a provider failure is
   * logged and never fails the caller (an analysis must not fail because a
   * phone was offline).
   */
  async notify(
    input: CreateNotificationInput,
  ): Promise<INotification | null> {
    const notification = await notificationRepository.create(input);

    try {
      const user = await UserService.getUserByClerkId(input.userId);
      const token = user?.expoPushToken?.trim();

      if (token) {
        const result = await sendExpoPushMessages([
          {
            to: token,
            title: input.title,
            body: input.body,
            data: {
              type: input.type,
              ...(input.data ?? {}),
            },
          },
        ]);

        if (result.invalidTokens.length > 0) {
          await UserService.clearInvalidPushTokens(result.invalidTokens);
        }
      }
    } catch (error) {
      console.error("Failed to deliver push notification:", error);
    }

    return notification;
  }

  /** Notify the owner of a video that its analysis finished successfully. */
  async notifyAnalysisCompleted(input: {
    userId: string;
    videoId: string;
    diagnosisId: string;
    fileName?: string;
  }): Promise<INotification | null> {
    const name = input.fileName?.trim() || "Your video";

    return this.notify({
      userId: input.userId,
      type: "analysis",
      title: "Analysis complete",
      body: `${name} is ready. Tap to see the findings and recommendations.`,
      data: {
        videoId: input.videoId,
        diagnosisId: input.diagnosisId,
        status: "completed",
      },
    });
  }

  /** Notify the owner of a video that its analysis could not be completed. */
  async notifyAnalysisFailed(input: {
    userId: string;
    videoId: string;
    fileName?: string;
  }): Promise<INotification | null> {
    const name = input.fileName?.trim() || "Your video";

    return this.notify({
      userId: input.userId,
      type: "analysis",
      title: "Analysis failed",
      body: `${name} could not be analyzed. Open your diagnoses to try again.`,
      data: {
        videoId: input.videoId,
        status: "failed",
      },
    });
  }

  /**
   * Announcement fan-out: one notification row per active farmer, plus a push
   * to each device that registered a token. Returns how many inbox rows were
   * written.
   */
  async broadcast(
    recipients: IUserAnnouncementRecipient[],
    input: {
      type: NotificationType;
      title: string;
      body: string;
      data?: CreateNotificationInput["data"];
    },
  ): Promise<number> {
    if (recipients.length === 0) return 0;

    const created = await notificationRepository.createMany(
      recipients.map((recipient) => ({
        userId: recipient.clerkId,
        type: input.type,
        title: input.title,
        body: input.body,
        ...(input.data ? { data: input.data } : {}),
      })),
    );

    // Farmers without a registered device still got the inbox row above.
    const messages: ExpoPushMessage[] = recipients.flatMap((recipient) =>
      recipient.expoPushToken
        ? [
            {
              to: recipient.expoPushToken,
              title: input.title,
              body: input.body,
              data: { type: input.type, ...(input.data ?? {}) },
            },
          ]
        : [],
    );

    if (messages.length > 0) {
      const result = await sendExpoPushMessages(messages);

      if (result.invalidTokens.length > 0) {
        await UserService.clearInvalidPushTokens(result.invalidTokens);
      }
    }

    return created;
  }

  async list(
    userId: string,
    options: {
      page?: number;
      limit?: number;
      type?: NotificationType;
    } = {},
  ): Promise<{
    data: NotificationDto[];
    meta: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      unread: number;
    };
  }> {
    const result = await notificationRepository.findByUser({
      page: options.page ?? 1,
      limit: Math.min(options.limit ?? 20, 50),
      filter: {
        userId,
        ...(options.type ? { type: options.type } : {}),
      },
    });

    return {
      data: result.data.map(toDto),
      meta: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
        unread: result.unread,
      },
    };
  }

  async unreadCount(userId: string, type?: NotificationType): Promise<number> {
    return notificationRepository.countUnread(userId, type);
  }

  async markRead(
    userId: string,
    notificationId: string,
  ): Promise<NotificationDto | null> {
    const updated = await notificationRepository.markRead(
      userId,
      notificationId,
    );

    return updated ? toDto(updated) : null;
  }

  async markAllRead(
    userId: string,
    type?: NotificationType,
  ): Promise<number> {
    const result = await notificationRepository.markAllRead(userId, type);

    return result.modifiedCount ?? 0;
  }
}

export const notificationService = new NotificationService();
