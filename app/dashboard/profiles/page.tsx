import Link from "next/link";
import { SocialLinksInline } from "@/components/social/social-links-inline";
import { getCurrentUserId } from "@/lib/auth/dal";
import { getUserProfiles } from "@/lib/queries/profiles";

export default async function ProfilesPage() {
  const userId = await getCurrentUserId();
  const userProfiles = await getUserProfiles(userId);

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Profiles</h1>
          <p className="mt-1 text-sm text-slate-600">Manage your public trails and profile slugs.</p>
        </div>
        <Link
          href="/dashboard/profiles/new"
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          New profile
        </Link>
      </div>

      {userProfiles.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-medium text-slate-800">You do not have any profiles yet.</p>
          <p className="mt-2 text-sm text-slate-600">Create your first trail to publish your creator links.</p>
          <Link
            href="/dashboard/profiles/new"
            className="mt-4 inline-flex min-h-11 items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Create first profile
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {userProfiles.map((profile) => (
            <article key={profile.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-base font-semibold text-slate-900">{profile.title}</p>
                  <p className="text-sm text-slate-600">/{profile.slug}</p>
                </div>
                <span
                  className={`rounded-full px-2 py-1 text-xs font-medium ${
                    profile.published
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {profile.published ? "Published" : "Draft"}
                </span>
              </div>

              <p className="mt-3 text-sm text-slate-500">
                {profile.linkCount} link{profile.linkCount === 1 ? "" : "s"}
              </p>

              <SocialLinksInline
                socialLinks={profile.socialLinks ?? {}}
                className="mt-3 justify-start gap-2"
                itemClassName="h-7 w-7 border-slate-300 bg-slate-50 text-slate-600 hover:border-slate-400 hover:text-slate-800"
                iconClassName="h-3.5 w-3.5"
              />

              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={`/dashboard/profiles/${profile.id}`}
                  className="inline-flex min-h-10 items-center rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                >
                  Edit
                </Link>
                <a
                  href={`/${profile.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-10 items-center rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                >
                  Open
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
