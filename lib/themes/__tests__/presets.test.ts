import { describe, expect, it } from "vitest";
import { DEFAULT_THEME_ID, getThemePreset, THEME_IDS, THEME_PRESETS } from "@/lib/themes/presets";

describe("theme presets", () => {
  it("exposes six selectable presets", () => {
    expect(THEME_PRESETS).toHaveLength(6);
    expect(THEME_IDS).toHaveLength(6);
    expect(THEME_PRESETS.map((theme) => theme.id)).toEqual(THEME_IDS);
  });

  it("returns default preset for unknown theme id", () => {
    const fallback = getThemePreset("unknown-theme");

    expect(fallback.id).toBe(DEFAULT_THEME_ID);
  });
});
