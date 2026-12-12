import type { NextFunction, Request, Response } from "express";

import type { ApiResponse } from "../../core/types/api.type.js";
import { wrapResponse } from "../../core/utils/response.util.js";
import type { NotificationService } from "./notification.service.js";
import type { NotificationDto, NotificationType } from "./notification.types.js";
import {
  notificationIdParamSchema,
  notificationListQuerySchema,
} from "./notification.validation.js";

type NotificationListPayload = {
  data: NotificationDto[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    unread: number;
  };
};

export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  /** GET /api/v1/notifications?type=&page=&limit= */
  list = async (
    req: Request,
    res: Response<ApiResponse<NotificationListPayload>>,
    next: NextFunction,
  ): Promise<void> => {
    try {
      if (!req.auth) {
        wrapResponse(
          "User not authenticated",
          401,
          res,
          null as unknown as NotificationListPayload,
        );
        return;
      }

      const parsed = notificationListQuerySchema.safeParse(req.query);

      if (!parsed.success) {
        wrapResponse(
          parsed.error.issues.map((issue) => issue.message).join(", "),
          400,
          res,
          null as unknown as NotificationListPayload,
        );
        return;
      }

      const result = await this.notificationService.list(req.auth.userId, {
        page: parsed.data.page,
        limit: parsed.data.limit,
        ...(parsed.data.type ? { type: parsed.data.type } : {}),
      });

      wrapResponse("Notifications retrieved successfully", 200, res, result);
    } catch (error) {
      next(error);
    }
  };

  /** GET /api/v1/notifications/unread-count?type= */
  unreadCount = async (
    req: Request,
    res: Response<ApiResponse<{ count: number }>>,
    next: NextFunction,
  ): Promise<void> => {
    try {
      if (!req.auth) {
        wrapResponse(
          "User not authenticated",
          401,
          res,
          null as unknown as { count: number },
        );
        return;
      }

      const type = req.query.type as NotificationType | undefined;
      const allowed: NotificationType[] = ["announcement", "analysis", "system"];

      const count = await this.notificationService.unreadCount(
        req.auth.userId,
        type && allowed.includes(type) ? type : undefined,
      );

      wrapResponse("Unread notifications counted", 200, res, { count });
    } catch (error) {
      next(error);
    }
  };

  /** PATCH /api/v1/notifications/:notificationId/read */
  markRead = async (
    req: Request<{ notificationId: string }>,
    res: Response<ApiResponse<NotificationDto | null>>,
    next: NextFunction,
  ): Promise<void> => {
    try {
      if (!req.auth) {
        wrapResponse(
          "User not authenticated",
          401,
          res,
          null as unknown as NotificationDto,
        );
        return;
      }

      const parsed = notificationIdParamSchema.safeParse(req.params);

      if (!parsed.success) {
        wrapResponse(
          parsed.error.issues.map((issue) => issue.message).join(", "),
          400,
          res,
          null as unknown as NotificationDto,
        );
        return;
      }

      const notification = await this.notificationService.markRead(
        req.auth.userId,
        parsed.data.notificationId,
      );

      if (!notification) {
        wrapResponse("Notification not found", 404, res, null);
        return;
      }

      wrapResponse("Notification marked as read", 200, res, notification);
    } catch (error) {
      next(error);
    }
  };

  /** PATCH /api/v1/notifications/read-all?type= */
  markAllRead = async (
    req: Request,
    res: Response<ApiResponse<{ updated: number }>>,
    next: NextFunction,
  ): Promise<void> => {
    try {
      if (!req.auth) {
        wrapResponse(
          "User not authenticated",
          401,
          res,
          null as unknown as { updated: number },
        );
        return;
      }

      const type = req.query.type as NotificationType | undefined;
      const allowed: NotificationType[] = ["announcement", "analysis", "system"];

      const updated = await this.notificationService.markAllRead(
        req.auth.userId,
        type && allowed.includes(type) ? type : undefined,
      );

      wrapResponse("All notifications marked as read", 200, res, { updated });
    } catch (error) {
      next(error);
    }
  };
}
