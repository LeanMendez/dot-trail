import { describe, expect, it } from "vitest";
import {
  createProfileSchema,
  updateProfileSchema,
} from "@/lib/validators/profile";

describe("profile validators", () => {
  it("accepts a valid create payload", () => {
    const result = createProfileSchema.parse({
      slug: "my-profile",
      title: "My Profile",
      bio: "A short bio",
      themeId: "clean",
    });

    expect(result).toMatchObject({
      slug: "my-profile",
      title: "My Profile",
      bio: "A short bio",
      themeId: "clean",
    });
  });

  it("rejects invalid slug formats", () => {
    const invalidSlugs = ["Abc", "bad_slug", "-start", "end-"];

    for (const slug of invalidSlugs) {
      const parsed = createProfileSchema.safeParse({ slug, title: "Valid title" });
      expect(parsed.success).toBe(false);
    }
  });

  it("rejects reserved slugs", () => {
    const parsed = createProfileSchema.safeParse({
      slug: "admin",
      title: "Reserved",
    });

    expect(parsed.success).toBe(false);

    if (!parsed.success) {
      expect(parsed.error.issues[0]?.message).toContain("reserved");
    }
  });

  it("rejects invalid social links in update schema", () => {
    const parsed = updateProfileSchema.safeParse({
      id: "2eebf8ac-7e43-4e52-9f20-74c2574cbf69",
      socialLinks: {
        twitter: "not-a-url",
      },
    });

    expect(parsed.success).toBe(false);

    if (!parsed.success) {
      expect(parsed.error.flatten().fieldErrors.socialLinks).toBeDefined();
    }
  });
});
