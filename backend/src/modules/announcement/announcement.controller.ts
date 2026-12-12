import type { NextFunction, Request, Response } from "express";

import { wrapResponse } from "../../core/utils/response.util.js";
import { UserService } from "../user/user.service.js";
import type { AnnouncementService } from "./announcement.service.js";
import type { PublishAnnouncementResult } from "./announcement.types.js";
import {
  announcementIdParamSchema,
  announcementListQuerySchema,
  createAnnouncementSchema,
  updateAnnouncementSchema,
} from "./announcement.validation.js";

const NOT_FOUND = "Announcement not found";

export class AnnouncementController {
  constructor(private readonly announcementService: AnnouncementService) {}

  /** GET /api/v1/announcements */
  list = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const parsed = announcementListQuerySchema.safeParse(req.query);

      if (!parsed.success) {
        wrapResponse(
          parsed.error.issues.map((issue) => issue.message).join(", "),
          400,
          res,
          null,
        );
        return;
      }

      const result = await this.announcementService.list({
        page: parsed.data.page,
        limit: parsed.data.limit,
        filter: {
          ...(parsed.data.status ? { status: parsed.data.status } : {}),
          ...(parsed.data.search ? { search: parsed.data.search } : {}),
        },
      });

      wrapResponse("Announcements retrieved successfully", 200, res, result);
    } catch (error) {
      next(error);
    }
  };

  /** POST /api/v1/announcements */
  create = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      if (!req.auth) {
        wrapResponse("User not authenticated", 401, res, null);
        return;
      }

      const parsed = createAnnouncementSchema.safeParse(req.body);

      if (!parsed.success) {
        wrapResponse(
          parsed.error.issues.map((issue) => issue.message).join(", "),
          400,
          res,
          null,
        );
        return;
      }

      const profile = await UserService.getUserByClerkId(req.auth.userId);

      const announcement = await this.announcementService.create(
        {
          title: parsed.data.title,
          body: parsed.data.body,
          ...(parsed.data.scheduledAt !== undefined
            ? { scheduledAt: parsed.data.scheduledAt }
            : {}),
        },
        {
          clerkId: req.auth.userId,
          ...(profile?.name ? { name: profile.name } : {}),
        },
      );

      wrapResponse("Announcement created successfully", 201, res, announcement);
    } catch (error) {
      next(error);
    }
  };

  /** GET /api/v1/announcements/:announcementId */
  getById = async (
    req: Request<{ announcementId: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const parsed = announcementIdParamSchema.safeParse(req.params);

      if (!parsed.success) {
        wrapResponse("Invalid announcement ID", 400, res, null);
        return;
      }

      const announcement = await this.announcementService.getById(
        parsed.data.announcementId,
      );

      if (!announcement) {
        wrapResponse(NOT_FOUND, 404, res, null);
        return;
      }

      wrapResponse("Announcement retrieved successfully", 200, res, announcement);
    } catch (error) {
      next(error);
    }
  };

  /** PATCH /api/v1/announcements/:announcementId */
  update = async (
    req: Request<{ announcementId: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const idParsed = announcementIdParamSchema.safeParse(req.params);

      if (!idParsed.success) {
        wrapResponse("Invalid announcement ID", 400, res, null);
        return;
      }

      const parsed = updateAnnouncementSchema.safeParse(req.body);

      if (!parsed.success) {
        wrapResponse(
          parsed.error.issues.map((issue) => issue.message).join(", "),
          400,
          res,
          null,
        );
        return;
      }

      const announcement = await this.announcementService.update(
        idParsed.data.announcementId,
        {
          ...(parsed.data.title !== undefined
            ? { title: parsed.data.title }
            : {}),
          ...(parsed.data.body !== undefined ? { body: parsed.data.body } : {}),
          ...(parsed.data.status !== undefined
            ? { status: parsed.data.status }
            : {}),
          ...(parsed.data.scheduledAt !== undefined
            ? { scheduledAt: parsed.data.scheduledAt }
            : {}),
        },
      );

      wrapResponse("Announcement updated successfully", 200, res, announcement);
    } catch (error) {
      if (error instanceof Error && error.message === NOT_FOUND) {
        wrapResponse(NOT_FOUND, 404, res, null);
        return;
      }

      if (
        error instanceof Error &&
        error.message === "A scheduled announcement needs a schedule date"
      ) {
        wrapResponse(error.message, 400, res, null);
        return;
      }

      next(error);
    }
  };

  /** DELETE /api/v1/announcements/:announcementId */
  remove = async (
    req: Request<{ announcementId: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const parsed = announcementIdParamSchema.safeParse(req.params);

      if (!parsed.success) {
        wrapResponse("Invalid announcement ID", 400, res, null);
        return;
      }

      await this.announcementService.delete(parsed.data.announcementId);

      wrapResponse("Announcement deleted successfully", 200, res, {
        deleted: true,
      });
    } catch (error) {
      if (error instanceof Error && error.message === NOT_FOUND) {
        wrapResponse(NOT_FOUND, 404, res, null);
        return;
      }

      next(error);
    }
  };

  /** POST /api/v1/announcements/:announcementId/publish */
  publish = async (
    req: Request<{ announcementId: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const parsed = announcementIdParamSchema.safeParse(req.params);

      if (!parsed.success) {
        wrapResponse("Invalid announcement ID", 400, res, null);
        return;
      }

      const result: PublishAnnouncementResult =
        await this.announcementService.publishNow(parsed.data.announcementId);

      wrapResponse(
        `Announcement published to ${result.recipients} farmer(s)`,
        200,
        res,
        result,
      );
    } catch (error) {
      if (error instanceof Error && error.message === NOT_FOUND) {
        wrapResponse(NOT_FOUND, 404, res, null);
        return;
      }

      next(error);
    }
  };
}
