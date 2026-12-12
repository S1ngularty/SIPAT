import { z } from "zod";

export const notificationTypeSchema = z.enum([
  "announcement",
  "analysis",
  "system",
]);

export const notificationListQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(20),
  type: notificationTypeSchema.optional(),
});

export const notificationIdParamSchema = z.object({
  notificationId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid notification ID"),
});

export type NotificationListQuery = z.infer<typeof notificationListQuerySchema>;
