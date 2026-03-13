import { type CSSProperties } from "react";
import { getThemePreset } from "@/lib/themes/presets";

type ThemeCssVariables = Record<`--${string}`, string>;

export function buildThemeStyle(themeId: string): CSSProperties & ThemeCssVariables {
  const preset = getThemePreset(themeId);

  return { ...preset.variables };
}
