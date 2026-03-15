import Link from "next/link";
import { getCurrentUserId } from "@/lib/auth/dal";
import { getDashboardSummary } from "@/lib/queries/dashboard";

export default async function DashboardPage() {
  const userId = await getCurrentUserId();
  const summary = await getDashboardSummary(userId);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard overview</h1>
        <p className="mt-1 text-sm text-slate-600">Track your profiles, links, and recent performance from one place.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Profiles</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{summary.profileCount}</p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Links</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{summary.linkCount}</p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Page views (30d)</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{summary.totalPageViews30d}</p>
        </article>
      </div>

      {summary.profiles.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-medium text-slate-800">You do not have any profiles yet.</p>
          <p className="mt-2 text-sm text-slate-600">Create your first profile to start collecting links and analytics.</p>
          <Link
            href="/dashboard/profiles/new"
            className="mt-4 inline-flex min-h-11 items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Create first profile
          </Link>
        </div>
      ) : (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Your profiles</h2>

          <div className="mt-4 space-y-3">
            {summary.profiles.map((profile) => (
              <article
                key={profile.id}
                className="flex flex-col gap-3 rounded-lg border border-slate-200 p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">{profile.title}</p>
                  <p className="text-xs text-slate-600">/{profile.slug}</p>
                </div>

                <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:gap-3">
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-medium ${
                      profile.published ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {profile.published ? "Published" : "Draft"}
                  </span>

                  <span className="text-xs text-slate-600">{profile.pageViews30d} views (30d)</span>

                  <Link
                    href={`/dashboard/profiles/${profile.id}`}
                    className="inline-flex min-h-10 items-center rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-700 hover:bg-slate-100"
                  >
                    Edit
                  </Link>

                  <Link
                    href={`/dashboard/profiles/${profile.id}/analytics`}
                    className="inline-flex min-h-10 items-center rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-700 hover:bg-slate-100"
                  >
                    Analytics
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </section>
  );
}
