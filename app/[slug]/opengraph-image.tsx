import { ImageResponse } from "next/og";
import { getProfileBySlug } from "@/lib/queries/profiles";
import { getThemePreset } from "@/lib/themes/presets";

export const alt = "Dot-Trail profile preview";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

type OpenGraphImageProps = {
  params: Promise<{
    slug: string;
  }>;
};

function truncateBio(value: string | null, maxLength = 140): string {
  if (!value) {
    return "Creator profile powered by Dot-Trail.";
  }

  const trimmed = value.trim();

  if (trimmed.length <= maxLength) {
    return trimmed;
  }

  return `${trimmed.slice(0, maxLength - 1)}...`;
}

function renderFallback() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f8f8f6",
          color: "#111110",
          fontSize: 64,
          fontWeight: 700,
        }}
      >
        Dot-Trail
      </div>
    ),
    {
      ...size,
    },
  );
}

export default async function OpenGraphImage({ params }: OpenGraphImageProps) {
  const { slug } = await params;
  const profile = await getProfileBySlug(slug);

  if (!profile) {
    return renderFallback();
  }

  const theme = getThemePreset(profile.themeId);
  const bio = truncateBio(profile.bio);
  const avatarInitial = profile.title.slice(0, 1).toUpperCase();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: theme.variables["--background"],
          color: theme.variables["--foreground"],
          fontFamily: "system-ui, sans-serif",
          padding: 56,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(135deg, ${theme.variables["--muted"]} 0%, ${theme.variables["--background"]} 60%)`,
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            width: "100%",
            height: "100%",
            borderRadius: 30,
            border: `2px solid ${theme.variables["--border"]}`,
            background: theme.variables["--card"],
            padding: 44,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 760 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={`${profile.title} avatar`}
                  width={88}
                  height={88}
                  style={{
                    borderRadius: "9999px",
                    objectFit: "cover",
                    border: `4px solid ${theme.variables["--card"]}`,
                    marginRight: 20,
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 88,
                    height: 88,
                    borderRadius: "9999px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 20,
                    background: theme.variables["--muted"],
                    color: theme.variables["--muted-foreground"],
                    fontSize: 36,
                    fontWeight: 700,
                  }}
                >
                  {avatarInitial}
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.05, color: theme.variables["--card-foreground"] }}>
                  {profile.title}
                </div>
                <div
                  style={{
                    marginTop: 8,
                    fontSize: 24,
                    color: theme.variables["--muted-foreground"],
                  }}
                >
                  @{profile.slug}
                </div>
              </div>
            </div>

            <div
              style={{
                fontSize: 28,
                lineHeight: 1.35,
                color: theme.variables["--muted-foreground"],
              }}
            >
              {bio}
            </div>
          </div>

          <div
            style={{
              alignSelf: "flex-end",
              background: theme.variables["--primary"],
              color: theme.variables["--primary-foreground"],
              borderRadius: 9999,
              padding: "10px 18px",
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            Dot-Trail
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
