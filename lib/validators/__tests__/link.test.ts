import { describe, expect, it } from "vitest";
import { createLinkSchema } from "@/lib/validators/link";

describe("link validators", () => {
  it("accepts a valid create payload", () => {
    const result = createLinkSchema.parse({
      profileId: "2eebf8ac-7e43-4e52-9f20-74c2574cbf69",
      title: "Portfolio",
      url: "https://example.com",
      icon: "globe",
      startsAt: "2026-03-12T10:00:00.000Z",
      endsAt: "2026-03-12T11:00:00.000Z",
    });

    expect(result).toMatchObject({
      profileId: "2eebf8ac-7e43-4e52-9f20-74c2574cbf69",
      title: "Portfolio",
      url: "https://example.com",
      icon: "globe",
    });
  });

  it("rejects an invalid url", () => {
    const parsed = createLinkSchema.safeParse({
      profileId: "2eebf8ac-7e43-4e52-9f20-74c2574cbf69",
      title: "Broken",
      url: "not-a-url",
    });

    expect(parsed.success).toBe(false);
  });

  it("rejects schedule windows where startsAt is after or equal to endsAt", () => {
    const parsed = createLinkSchema.safeParse({
      profileId: "2eebf8ac-7e43-4e52-9f20-74c2574cbf69",
      title: "Timed",
      url: "https://example.com/timed",
      startsAt: "2026-03-12T12:00:00.000Z",
      endsAt: "2026-03-12T12:00:00.000Z",
    });

    expect(parsed.success).toBe(false);
  });
});
