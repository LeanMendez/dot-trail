import { and, asc, count, desc, eq, gte, isNotNull, isNull, lte, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { analyticEvents, links } from "@/lib/db/schema";

export type DateRange = {
  from: Date;
  to: Date;
};

export type AnalyticsSummary = {
  totalPageViews: number;
  totalLinkClicks: number;
};

export type TimeSeriesPoint = {
  date: string;
  count: number;
};

export type RankedLink = {
  linkId: string;
  title: string;
  url: string;
  clickCount: number;
};

export type BreakdownItem = {
  label: string;
  count: number;
};

function buildRangeFilter(profileId: string, range: DateRange) {
  return and(
    eq(analyticEvents.profileId, profileId),
    gte(analyticEvents.timestamp, range.from),
    lte(analyticEvents.timestamp, range.to),
  );
}

function toNumber(value: number | string): number {
  return typeof value === "number" ? value : Number(value);
}

export async function getProfileAnalyticsSummary(
  profileId: string,
  range: DateRange,
): Promise<AnalyticsSummary> {
  const rows = await db
    .select({
      type: analyticEvents.type,
      total: count(analyticEvents.id),
    })
    .from(analyticEvents)
    .where(buildRangeFilter(profileId, range))
    .groupBy(analyticEvents.type);

  let totalPageViews = 0;
  let totalLinkClicks = 0;

  for (const row of rows) {
    if (row.type === "page_view") {
      totalPageViews = toNumber(row.total);
    }

    if (row.type === "link_click") {
      totalLinkClicks = toNumber(row.total);
    }
  }

  return {
    totalPageViews,
    totalLinkClicks,
  };
}

export async function getPageViewTimeSeries(
  profileId: string,
  range: DateRange,
): Promise<TimeSeriesPoint[]> {
  const dateExpr = sql<string>`DATE(${analyticEvents.timestamp})`;

  const rows = await db
    .select({
      date: dateExpr,
      count: count(analyticEvents.id),
    })
    .from(analyticEvents)
    .where(and(buildRangeFilter(profileId, range), eq(analyticEvents.type, "page_view")))
    .groupBy(dateExpr)
    .orderBy(asc(dateExpr));

  return rows.map((row) => ({
    date: row.date,
    count: toNumber(row.count),
  }));
}

export async function getTopLinks(
  profileId: string,
  range: DateRange,
  limit = 10,
): Promise<RankedLink[]> {
  const clicksExpr = count(analyticEvents.id);

  const rows = await db
    .select({
      linkId: analyticEvents.linkId,
      title: links.title,
      url: links.url,
      clickCount: clicksExpr,
    })
    .from(analyticEvents)
    .innerJoin(links, eq(links.id, analyticEvents.linkId))
    .where(
      and(
        buildRangeFilter(profileId, range),
        eq(analyticEvents.type, "link_click"),
        isNotNull(analyticEvents.linkId),
        isNull(links.deletedAt),
      ),
    )
    .groupBy(analyticEvents.linkId, links.title, links.url)
    .orderBy(desc(clicksExpr))
    .limit(limit);

  return rows.flatMap((row) =>
    row.linkId
      ? [
          {
            linkId: row.linkId,
            title: row.title,
            url: row.url,
            clickCount: toNumber(row.clickCount),
          },
        ]
      : [],
  );
}

export async function getDeviceBreakdown(
  profileId: string,
  range: DateRange,
): Promise<BreakdownItem[]> {
  const totalExpr = count(analyticEvents.id);

  const rows = await db
    .select({
      label: analyticEvents.device,
      count: totalExpr,
    })
    .from(analyticEvents)
    .where(
      and(
        buildRangeFilter(profileId, range),
        eq(analyticEvents.type, "page_view"),
        isNotNull(analyticEvents.device),
      ),
    )
    .groupBy(analyticEvents.device)
    .orderBy(desc(totalExpr));

  return rows.flatMap((row) => (row.label ? [{ label: row.label, count: toNumber(row.count) }] : []));
}

export async function getBrowserBreakdown(
  profileId: string,
  range: DateRange,
): Promise<BreakdownItem[]> {
  const totalExpr = count(analyticEvents.id);

  const rows = await db
    .select({
      label: analyticEvents.browser,
      count: totalExpr,
    })
    .from(analyticEvents)
    .where(
      and(
        buildRangeFilter(profileId, range),
        eq(analyticEvents.type, "page_view"),
        isNotNull(analyticEvents.browser),
      ),
    )
    .groupBy(analyticEvents.browser)
    .orderBy(desc(totalExpr));

  return rows.flatMap((row) => (row.label ? [{ label: row.label, count: toNumber(row.count) }] : []));
}

export async function getCountryBreakdown(
  profileId: string,
  range: DateRange,
): Promise<BreakdownItem[]> {
  const totalExpr = count(analyticEvents.id);

  const rows = await db
    .select({
      label: analyticEvents.country,
      count: totalExpr,
    })
    .from(analyticEvents)
    .where(
      and(
        buildRangeFilter(profileId, range),
        eq(analyticEvents.type, "page_view"),
        isNotNull(analyticEvents.country),
      ),
    )
    .groupBy(analyticEvents.country)
    .orderBy(desc(totalExpr));

  return rows.flatMap((row) => (row.label ? [{ label: row.label, count: toNumber(row.count) }] : []));
}

export async function getReferrerBreakdown(
  profileId: string,
  range: DateRange,
): Promise<BreakdownItem[]> {
  const totalExpr = count(analyticEvents.id);

  const rows = await db
    .select({
      label: analyticEvents.referrer,
      count: totalExpr,
    })
    .from(analyticEvents)
    .where(
      and(
        buildRangeFilter(profileId, range),
        eq(analyticEvents.type, "page_view"),
        isNotNull(analyticEvents.referrer),
      ),
    )
    .groupBy(analyticEvents.referrer)
    .orderBy(desc(totalExpr));

  return rows.flatMap((row) => (row.label ? [{ label: row.label, count: toNumber(row.count) }] : []));
}
