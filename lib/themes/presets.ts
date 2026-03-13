type ThemeVariableName =
  | "--background"
  | "--foreground"
  | "--muted"
  | "--muted-foreground"
  | "--border"
  | "--card"
  | "--card-foreground"
  | "--primary"
  | "--primary-foreground";

export type ThemeVariables = Record<ThemeVariableName, string>;

export const THEME_IDS = ["default", "sunset", "forest", "ocean", "graphite", "candy"] as const;

export type ThemeId = (typeof THEME_IDS)[number];

export type ThemePreset = {
  id: ThemeId;
  label: string;
  description: string;
  variables: ThemeVariables;
};

export const DEFAULT_THEME_ID: ThemeId = "default";

export const THEME_PRESETS: readonly ThemePreset[] = [
  {
    id: "default",
    label: "Default",
    description: "Neutral and premium",
    variables: {
      "--background": "#f8f8f6",
      "--foreground": "#111110",
      "--muted": "#f0efed",
      "--muted-foreground": "#6b6a67",
      "--border": "#e4e3e0",
      "--card": "#ffffff",
      "--card-foreground": "#111110",
      "--primary": "#18181b",
      "--primary-foreground": "#ffffff",
    },
  },
  {
    id: "sunset",
    label: "Sunset",
    description: "Warm and editorial",
    variables: {
      "--background": "#fbf6f1",
      "--foreground": "#3b2216",
      "--muted": "#f4e7dd",
      "--muted-foreground": "#8b5e43",
      "--border": "#e8d3c2",
      "--card": "#fffdfb",
      "--card-foreground": "#3b2216",
      "--primary": "#b4532a",
      "--primary-foreground": "#fffaf7",
    },
  },
  {
    id: "forest",
    label: "Forest",
    description: "Organic and calm",
    variables: {
      "--background": "#f4f8f4",
      "--foreground": "#1f2f24",
      "--muted": "#e7efe8",
      "--muted-foreground": "#4f6a59",
      "--border": "#d4e2d6",
      "--card": "#ffffff",
      "--card-foreground": "#1f2f24",
      "--primary": "#2f6d4f",
      "--primary-foreground": "#ffffff",
    },
  },
  {
    id: "ocean",
    label: "Ocean",
    description: "Cool and composed",
    variables: {
      "--background": "#f3f8fb",
      "--foreground": "#1b2d3b",
      "--muted": "#e6eff6",
      "--muted-foreground": "#4f677a",
      "--border": "#d2e0eb",
      "--card": "#ffffff",
      "--card-foreground": "#1b2d3b",
      "--primary": "#2d6f95",
      "--primary-foreground": "#ffffff",
    },
  },
  {
    id: "graphite",
    label: "Graphite",
    description: "Elegant dark neutral",
    variables: {
      "--background": "#0f1115",
      "--foreground": "#e7e9ee",
      "--muted": "#1a1f28",
      "--muted-foreground": "#96a0b3",
      "--border": "#2b3342",
      "--card": "#131821",
      "--card-foreground": "#e7e9ee",
      "--primary": "#6ea8d6",
      "--primary-foreground": "#0d1118",
    },
  },
  {
    id: "candy",
    label: "Candy",
    description: "Rose studio",
    variables: {
      "--background": "#fbf5f8",
      "--foreground": "#3b2430",
      "--muted": "#f3e6ec",
      "--muted-foreground": "#7a5a68",
      "--border": "#e4d2dc",
      "--card": "#fffdfd",
      "--card-foreground": "#3b2430",
      "--primary": "#b84b7f",
      "--primary-foreground": "#ffffff",
    },
  },
];

const THEME_PRESET_MAP: Record<ThemeId, ThemePreset> = {
  default: THEME_PRESETS[0],
  sunset: THEME_PRESETS[1],
  forest: THEME_PRESETS[2],
  ocean: THEME_PRESETS[3],
  graphite: THEME_PRESETS[4],
  candy: THEME_PRESETS[5],
};

export function getThemePreset(themeId: string): ThemePreset {
  if (themeId in THEME_PRESET_MAP) {
    return THEME_PRESET_MAP[themeId as ThemeId];
  }

  return THEME_PRESET_MAP[DEFAULT_THEME_ID];
}
