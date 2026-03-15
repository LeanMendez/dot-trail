import { describe, expect, it } from "vitest";
import { recordEventSchema } from "@/lib/validators/analytics";

describe("analytics validator", () => {
  it("accepts a valid page_view event", () => {
    const parsed = recordEventSchema.safeParse({
      profileId: "profile-1",
      type: "page_view",
      referrer: "https://example.com",
    });

    expect(parsed.success).toBe(true);
  });

  it("accepts a valid link_click event with linkId", () => {
    const parsed = recordEventSchema.safeParse({
      profileId: "profile-1",
      linkId: "link-1",
      type: "link_click",
    });

    expect(parsed.success).toBe(true);
  });

  it("rejects missing profileId", () => {
    const parsed = recordEventSchema.safeParse({
      type: "page_view",
    });

    expect(parsed.success).toBe(false);
  });

  it("rejects invalid event type", () => {
    const parsed = recordEventSchema.safeParse({
      profileId: "profile-1",
      type: "open_app",
    });

    expect(parsed.success).toBe(false);
  });

  it("rejects link_click events without linkId", () => {
    const parsed = recordEventSchema.safeParse({
      profileId: "profile-1",
      type: "link_click",
    });

    expect(parsed.success).toBe(false);
  });
});
