import { DateRangePicker } from "@/components/dashboard/analytics/date-range-picker";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BreakdownList } from "@/components/dashboard/analytics/breakdown-list";
import { PageViewsChart } from "@/components/dashboard/analytics/page-views-chart";
import { SummaryCards } from "@/components/dashboard/analytics/summary-cards";
import { TopLinksTable } from "@/components/dashboard/analytics/top-links-table";
import { getCurrentUserId } from "@/lib/auth/dal";
import {
  getBrowserBreakdown,
  getCountryBreakdown,
  getDeviceBreakdown,
  getPageViewTimeSeries,
  getProfileAnalyticsSummary,
  getReferrerBreakdown,
  getTopLinks,
} from "@/lib/queries/analytics";
import { getProfileById } from "@/lib/queries/profiles";

type ProfileAnalyticsPageProps = {
  params: Promise<{
    profileId: string;
  }>;
  searchParams: Promise<{
    range?: string;
  }>;
};

function parseRangeDays(value: string | undefined): 7 | 30 | 90 {
  if (value === "7") {
    return 7;
  }

  if (value === "90") {
    return 90;
  }

  return 30;
}

function buildRange(days: 7 | 30 | 90) {
  const to = new Date();
  const from = new Date(to);
  from.setDate(from.getDate() - (days - 1));
  from.setHours(0, 0, 0, 0);

  return { from, to };
}

export default async function ProfileAnalyticsPage({ params, searchParams }: ProfileAnalyticsPageProps) {
  const { profileId } = await params;
  const resolvedSearchParams = await searchParams;
  const userId = await getCurrentUserId();
  const profile = await getProfileById(profileId, userId);

  if (!profile) {
    notFound();
  }

  const rangeDays = parseRangeDays(resolvedSearchParams.range);
  const range = buildRange(rangeDays);

  const [summary, pageViewsSeries, topLinks, deviceBreakdown, browserBreakdown, countryBreakdown, referrerBreakdown] =
    await Promise.all([
      getProfileAnalyticsSummary(profile.id, range),
      getPageViewTimeSeries(profile.id, range),
      getTopLinks(profile.id, range),
      getDeviceBreakdown(profile.id, range),
      getBrowserBreakdown(profile.id, range),
      getCountryBreakdown(profile.id, range),
      getReferrerBreakdown(profile.id, range),
    ]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Analytics</h1>
          <p className="mt-1 text-sm text-slate-600">
            Performance overview for @{profile.slug} in the last {rangeDays} days.
          </p>
        </div>

        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <DateRangePicker profileId={profile.id} selectedDays={rangeDays} />
          <a
            href={`/${profile.slug}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            View public page
          </a>
          <Link
            href={`/dashboard/profiles/${profile.id}`}
            className="inline-flex min-h-11 items-center rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            Back to profile
          </Link>
        </div>
      </div>

      <SummaryCards totalPageViews={summary.totalPageViews} totalLinkClicks={summary.totalLinkClicks} />

      <PageViewsChart data={pageViewsSeries} rangeLabel={`last ${rangeDays} days`} />

      <TopLinksTable links={topLinks} />

      <div className="grid gap-4 lg:grid-cols-2">
        <BreakdownList title="Devices" items={deviceBreakdown} />
        <BreakdownList title="Browsers" items={browserBreakdown} />
        <BreakdownList title="Countries" items={countryBreakdown} />
        <BreakdownList title="Referrers" items={referrerBreakdown} />
      </div>
    </section>
  );
}
