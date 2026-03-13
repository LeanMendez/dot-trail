import { z } from "zod";

const scheduleRefinement = (
  data: {
    startsAt?: Date | null;
    endsAt?: Date | null;
  },
  ctx: z.RefinementCtx,
) => {
  if (data.startsAt && data.endsAt && data.startsAt >= data.endsAt) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "startsAt must be before endsAt",
      path: ["startsAt"],
    });
  }
};

export const createLinkSchema = z
  .object({
    profileId: z.string().uuid(),
    title: z.string().trim().min(1, "Title is required").max(100),
    url: z.string().url("URL must be valid"),
    icon: z.string().trim().max(50).optional(),
    published: z.boolean().default(true),
    startsAt: z.coerce.date().nullable().optional(),
    endsAt: z.coerce.date().nullable().optional(),
  })
  .superRefine(scheduleRefinement);

export const updateLinkSchema = z
  .object({
    id: z.string().uuid(),
    profileId: z.string().uuid(),
    title: z.string().trim().min(1).max(100).optional(),
    url: z.string().url().optional(),
    icon: z.string().trim().max(50).optional(),
    published: z.boolean().optional(),
    startsAt: z.coerce.date().nullable().optional(),
    endsAt: z.coerce.date().nullable().optional(),
  })
  .superRefine(scheduleRefinement);

export const reorderLinksSchema = z.object({
  profileId: z.string().uuid(),
  linkIds: z.array(z.string().uuid()).min(1),
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;
export type UpdateLinkInput = z.infer<typeof updateLinkSchema>;
