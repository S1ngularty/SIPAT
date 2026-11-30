
import { z } from "zod";

const localizedTextSchema = z.object({
  en: z.string().trim().min(1, "English text is required"),
  tl: z.string().trim().min(1, "Tagalog text is required"),
});

export const createActionReferenceSchema = z.object({
  actionRef: z.string().trim().min(1),
  label: localizedTextSchema,
  description: localizedTextSchema,
  imageUrl: z.string().url(),
});

export const updateActionReferenceSchema = z.object({
  label: localizedTextSchema,
  description: localizedTextSchema,
  imageUrl: z.string().url(),
});
