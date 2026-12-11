import { z } from "zod";

const videoStatusSchema = z.enum([
  "pending_upload",
  "uploaded",
  "processing",
  "completed",
  "failed",
  "cancelled",
]);

export const adminDashboardQuerySchema = z.object({
  range: z.enum(["24h", "3d", "7d", "30d", "all"]).default("7d"),
});

export const adminVideoQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  status: videoStatusSchema.optional(),
  search: z.string().trim().max(120).optional(),
});

export const adminFarmerQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().trim().max(120).optional(),
});

export const correctEvidenceSchema = z
  .object({
    crop: z.string().trim().min(1).max(80).optional(),
    condition: z.string().trim().min(1).max(120).optional(),
  })
  .refine((value) => Boolean(value.crop || value.condition), {
    message: "Provide a corrected crop or condition",
  });

export type AdminDashboardQueryInput = z.infer<
  typeof adminDashboardQuerySchema
>;
export type AdminVideoQueryInput = z.infer<typeof adminVideoQuerySchema>;
export type AdminFarmerQueryInput = z.infer<typeof adminFarmerQuerySchema>;
export type CorrectEvidenceInput = z.infer<typeof correctEvidenceSchema>;
