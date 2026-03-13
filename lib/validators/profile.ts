import { z } from "zod";
import { THEME_IDS } from "@/lib/themes/presets";
import { RESERVED_SLUGS } from "@/lib/validators/common";

const slugSchema = z
  .string()
  .trim()
  .min(3, "Slug must have at least 3 characters")
  .max(40, "Slug can have at most 40 characters")
  .regex(/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/, "Slug must use lowercase letters, numbers, and hyphens")
  .refine((value) => !RESERVED_SLUGS.has(value), "This slug is reserved");

const themeIdSchema = z.enum(THEME_IDS);

export const createProfileSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(1, "Title is required").max(100),
  bio: z.string().trim().max(300).optional(),
  themeId: themeIdSchema.default("default"),
});

export const updateProfileSchema = z.object({
  id: z.string().uuid(),
  slug: slugSchema.optional(),
  title: z.string().trim().min(1).max(100).optional(),
  bio: z.string().trim().max(300).optional(),
  themeId: themeIdSchema.optional(),
  published: z.boolean().optional(),
  seoTitle: z.string().trim().max(60).optional(),
  seoDescription: z.string().trim().max(160).optional(),
  socialLinks: z.record(z.string(), z.string().url()).optional(),
});

export const checkSlugSchema = z.object({
  slug: slugSchema,
  excludeProfileId: z.string().uuid().optional(),
});

export type CreateProfileInput = z.infer<typeof createProfileSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
