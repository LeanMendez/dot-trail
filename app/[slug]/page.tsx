import { type Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { SocialLinksInline } from "@/components/social/social-links-inline";
import { getActiveLinksForProfile } from "@/lib/queries/links";
import { getProfileBySlug } from "@/lib/queries/profiles";
import { buildThemeStyle } from "@/lib/themes/style";

type PublicProfilePageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({ params }: PublicProfilePageProps): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getProfileBySlug(slug);

  if (!profile) {
    return {
      title: "Profile not found | Dot-Trail",
      description: "The requested profile does not exist or is not published.",
    };
  }

  return {
    title: profile.seoTitle ?? `${profile.title} | Dot-Trail`,
    description: profile.seoDescription ?? profile.bio ?? "Creator profile powered by Dot-Trail.",
  };
}

export default async function PublicProfilePage({ params }: PublicProfilePageProps) {
  const { slug } = await params;
  const profile = await getProfileBySlug(slug);

  if (!profile) {
    notFound();
  }

  const activeLinks = await getActiveLinksForProfile(profile.id);
  const socialLinks = profile.socialLinks ?? {};
  const themeStyle = buildThemeStyle(profile.themeId);

  return (
    <main
      style={{
        ...themeStyle,
        backgroundImage:
          "radial-gradient(ellipse 80% 40% at 50% 0%, color-mix(in srgb, var(--primary) 12%, transparent) 0%, transparent 100%)",
      }}
      className="min-h-screen bg-[var(--background)] px-4 py-10 text-[var(--foreground)] sm:px-6"
    >
      <div className="mx-auto w-full max-w-sm space-y-5">
        <header className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)] shadow-sm">
          <div
            className="h-20 w-full"
            style={{
              background:
                "linear-gradient(135deg, color-mix(in srgb, var(--primary) 30%, var(--muted)) 0%, var(--muted) 100%)",
            }}
          />

          <div className="px-6 pb-8 pt-2 text-center">
            {profile.avatarUrl ? (
              <Image
                src={profile.avatarUrl}
                alt={`${profile.title} avatar`}
                width={80}
                height={80}
                className="mx-auto -mt-10 h-20 w-20 rounded-full border-4 border-[var(--card)] object-cover shadow-sm"
              />
            ) : (
              <div
                className="mx-auto -mt-10 flex h-20 w-20 items-center justify-center rounded-full border-4 border-[var(--card)] text-lg font-semibold shadow-sm"
                style={{
                  backgroundColor: "var(--muted)",
                  color: "var(--muted-foreground)",
                }}
              >
                {profile.title.slice(0, 1).toUpperCase()}
              </div>
            )}

            <h1 className="mt-4 text-2xl font-semibold tracking-tight">{profile.title}</h1>
            <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--muted-foreground)]">
              @{profile.slug}
            </p>
            {profile.bio ? (
              <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-[var(--muted-foreground)]">{profile.bio}</p>
            ) : null}

            <SocialLinksInline socialLinks={socialLinks} className="mt-5" />
          </div>
        </header>

        <section className="space-y-3">
          {activeLinks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] p-8 text-center">
              <p className="text-sm font-medium text-[var(--card-foreground)]">No active links right now.</p>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">Come back later for new updates.</p>
            </div>
          ) : (
            <div className="grid gap-3">
              {activeLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group block rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--primary)] hover:bg-[var(--muted)] hover:shadow-md"
                >
                  <div className="flex items-center justify-between px-4 py-3.5">
                    <span className="text-sm font-semibold text-[var(--card-foreground)]">{link.title}</span>
                    <span className="text-xs text-[var(--muted-foreground)] transition group-hover:text-[var(--primary)]">
                      ↗
                    </span>
                  </div>
                </a>
              ))}
            </div>
          )}
        </section>

        <div className="flex justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1 text-[11px] font-medium text-[var(--muted-foreground)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
            Dot-Trail
          </span>
        </div>
      </div>
    </main>
  );
}
