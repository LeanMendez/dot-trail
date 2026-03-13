export type SocialPlatform = "twitter" | "instagram" | "youtube" | "website" | "unknown";

const PLATFORM_ALIASES: Record<string, Exclude<SocialPlatform, "unknown">> = {
  twitter: "twitter",
  x: "twitter",
  xcom: "twitter",
  instagram: "instagram",
  ig: "instagram",
  insta: "instagram",
  youtube: "youtube",
  yt: "youtube",
  website: "website",
  web: "website",
  site: "website",
  homepage: "website",
};

const PLATFORM_LABELS: Record<Exclude<SocialPlatform, "unknown">, string> = {
  twitter: "Twitter",
  instagram: "Instagram",
  youtube: "YouTube",
  website: "Website",
};

export function normalizeSocialPlatformKey(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function resolveSocialPlatform(value: string): SocialPlatform {
  const normalized = normalizeSocialPlatformKey(value);

  if (!normalized) {
    return "unknown";
  }

  return PLATFORM_ALIASES[normalized] ?? "unknown";
}

export function getSocialLabel(value: string): string {
  const platform = resolveSocialPlatform(value);

  if (platform === "unknown") {
    const normalized = normalizeSocialPlatformKey(value);

    if (!normalized) {
      return "Social";
    }

    return normalized.charAt(0).toUpperCase() + normalized.slice(1);
  }

  return PLATFORM_LABELS[platform];
}

export function getSocialFallbackBadge(value: string): string {
  const normalized = normalizeSocialPlatformKey(value);

  if (!normalized) {
    return "SO";
  }

  return normalized.slice(0, 2).toUpperCase();
}
