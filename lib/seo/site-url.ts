const DEFAULT_SITE_URL = "http://localhost:3000";

function normalizeSiteUrl(value: string): string {
  return value.endsWith("/") ? value.slice(0, -1) : value;
}

export function getSiteUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_APP_URL;

  if (!envUrl) {
    return DEFAULT_SITE_URL;
  }

  return normalizeSiteUrl(envUrl);
}
