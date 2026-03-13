import { describe, expect, it } from "vitest";
import {
  getSocialFallbackBadge,
  getSocialLabel,
  normalizeSocialPlatformKey,
  resolveSocialPlatform,
} from "@/lib/social/platforms";

describe("social platforms", () => {
  it("normalizes social platform keys", () => {
    expect(normalizeSocialPlatformKey(" X.com ")).toBe("xcom");
    expect(normalizeSocialPlatformKey("You-Tube")).toBe("youtube");
  });

  it("resolves aliases for supported platforms", () => {
    expect(resolveSocialPlatform("x")).toBe("twitter");
    expect(resolveSocialPlatform("xcom")).toBe("twitter");
    expect(resolveSocialPlatform("ig")).toBe("instagram");
    expect(resolveSocialPlatform("yt")).toBe("youtube");
    expect(resolveSocialPlatform("homepage")).toBe("website");
  });

  it("returns unknown for unsupported keys", () => {
    expect(resolveSocialPlatform("threads")).toBe("unknown");
  });

  it("builds labels and fallback badge", () => {
    expect(getSocialLabel("x")).toBe("Twitter");
    expect(getSocialLabel("website")).toBe("Website");
    expect(getSocialLabel("threads")).toBe("Threads");
    expect(getSocialFallbackBadge("threads")).toBe("TH");
  });
});
