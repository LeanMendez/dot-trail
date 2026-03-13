import { describe, expect, it } from "vitest";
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
});
