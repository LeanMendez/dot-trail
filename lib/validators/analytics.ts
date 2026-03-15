import { z } from "zod";

const eventTypeSchema = z.enum(["page_view", "link_click"]);

export const recordEventSchema = z
  .object({
    profileId: z.string().trim().min(1, "Profile id is required"),
    linkId: z.string().trim().min(1).optional(),
    type: eventTypeSchema,
    referrer: z.string().trim().max(2000).optional(),
  })
  .superRefine((value, context) => {
    if (value.type === "link_click" && !value.linkId) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["linkId"],
        message: "linkId is required for link_click events",
      });
    }
  });

export type RecordEventInput = z.infer<typeof recordEventSchema>;
