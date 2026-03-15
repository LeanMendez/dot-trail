import { describe, expect, it } from "vitest";
import { THEME_IDS } from "@/lib/themes/presets";
import { buildThemeStyle } from "@/lib/themes/style";

describe("buildThemeStyle", () => {
  it("builds css variable style object from selected theme", () => {
    const style = buildThemeStyle("sunset");

    expect(style["--background" as keyof typeof style]).toBe("#fbf6f1");
    expect(style["--primary" as keyof typeof style]).toBe("#b4532a");
  });

  it("falls back to default theme for unknown id", () => {
    const style = buildThemeStyle("unknown-id");

    expect(style["--background" as keyof typeof style]).toBe("#f8f8f6");
    expect(style["--primary" as keyof typeof style]).toBe("#18181b");
  });

  it("includes all required theme variables for each preset", () => {
    for (const themeId of THEME_IDS) {
      const style = buildThemeStyle(themeId);

      expect(style["--background" as keyof typeof style]).toBeTruthy();
      expect(style["--foreground" as keyof typeof style]).toBeTruthy();
      expect(style["--muted" as keyof typeof style]).toBeTruthy();
      expect(style["--muted-foreground" as keyof typeof style]).toBeTruthy();
      expect(style["--border" as keyof typeof style]).toBeTruthy();
      expect(style["--card" as keyof typeof style]).toBeTruthy();
      expect(style["--card-foreground" as keyof typeof style]).toBeTruthy();
      expect(style["--primary" as keyof typeof style]).toBeTruthy();
      expect(style["--primary-foreground" as keyof typeof style]).toBeTruthy();
    }
  });
});
