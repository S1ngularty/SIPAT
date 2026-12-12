import { z } from "zod";

const titleSchema = z
  .string()
  .trim()
  .min(3, "Title must be at least 3 characters")
  .max(160, "Title is too long");

const bodySchema = z
  .string()
  .trim()
  .min(3, "Message must be at least 3 characters")
  .max(2000, "Message is too long");

export const createAnnouncementSchema = z.object({
  title: titleSchema,
  body: bodySchema,
  scheduledAt: z.coerce.date().nullish(),
});

export const updateAnnouncementSchema = z
  .object({
    title: titleSchema.optional(),
    body: bodySchema.optional(),
    // Publishing only happens through the scheduler or the publish endpoint.
    status: z.enum(["draft", "scheduled"]).optional(),
    scheduledAt: z.coerce.date().nullish(),
  })
  .refine(
    (value) =>
      value.title !== undefined ||
      value.body !== undefined ||
      value.status !== undefined ||
      value.scheduledAt !== undefined,
    { message: "Provide at least one field to update" },
  );

export const announcementListQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  status: z.enum(["draft", "scheduled", "published"]).optional(),
  search: z.string().trim().max(120).optional(),
});

export const announcementIdParamSchema = z.object({
  announcementId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid announcement ID"),
});

export type CreateAnnouncementBody = z.infer<typeof createAnnouncementSchema>;
export type UpdateAnnouncementBody = z.infer<typeof updateAnnouncementSchema>;
export type AnnouncementListQuery = z.infer<typeof announcementListQuerySchema>;
