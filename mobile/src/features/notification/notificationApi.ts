import { client } from "../../api/apiClient";
import type {
  AppNotification,
  NotificationListResult,
  NotificationType,
} from "./notificationTypes";

/**
 * The notification list endpoint nests `data` and `meta` inside `result`,
 * unlike the video endpoints which keep the rows in `result` and the page
 * fields in the envelope.
 */
type NotificationListPayload = NotificationListResult;

class NotificationAPI {
  /** The signed-in user's inbox, newest first. `GET /api/v1/notifications`. */
  async list({
    page = 1,
    limit = 20,
    type,
    token,
  }: {
    page?: number;
    limit?: number;
    type?: NotificationType;
    token?: string | null;
  } = {}): Promise<NotificationListResult> {
    const params = new URLSearchParams();

    params.append("page", String(page));
    params.append("limit", String(limit));
    if (type) params.append("type", type);

    const response = await client.request<NotificationListPayload>(
      `/api/v1/notifications?${params.toString()}`,
      { method: "GET" },
      { token },
    );

    const payload = response.result;

    return {
      data: Array.isArray(payload?.data) ? payload.data : [],
      meta: {
        page: Number(payload?.meta?.page ?? page),
        limit: Number(payload?.meta?.limit ?? limit),
        total: Number(payload?.meta?.total ?? 0),
        totalPages: Number(payload?.meta?.totalPages ?? 1),
        unread: Number(payload?.meta?.unread ?? 0),
      },
    };
  }

  /** Badge count for the home bell. */
  async unreadCount(token?: string | null): Promise<number> {
    const response = await client.request<{ count: number }>(
      "/api/v1/notifications/unread-count",
      { method: "GET" },
      { token },
    );

    return Number(response.result?.count ?? 0);
  }

  async markRead(
    notificationId: string,
    token?: string | null,
  ): Promise<AppNotification> {
    const response = await client.request<AppNotification>(
      `/api/v1/notifications/${notificationId}/read`,
      { method: "PATCH" },
      { token },
    );

    return response.result;
  }

  async markAllRead(
    token?: string | null,
    type?: NotificationType,
  ): Promise<number> {
    const params = new URLSearchParams();
    if (type) params.append("type", type);

    const query = params.toString();

    const response = await client.request<{ updated: number }>(
      `/api/v1/notifications/read-all${query ? `?${query}` : ""}`,
      { method: "PATCH" },
      { token },
    );

    return Number(response.result?.updated ?? 0);
  }

  /**
   * Store this device's Expo push token on the user profile so the backend can
   * notify the farmer about finished analyses and announcements.
   */
  async registerPushToken(
    expoPushToken: string,
    token?: string | null,
  ): Promise<void> {
    await client.request(
      "/api/v1/users/me/push-token",
      {
        method: "PUT",
        body: JSON.stringify({ token: expoPushToken }),
      },
      { token },
    );
  }

  /** Remove this device's token (notifications disabled / sign-out). */
  async clearPushToken(token?: string | null): Promise<void> {
    await client.request(
      "/api/v1/users/me/push-token",
      { method: "DELETE" },
      { token },
    );
  }
}

export const notificationApi = new NotificationAPI();
