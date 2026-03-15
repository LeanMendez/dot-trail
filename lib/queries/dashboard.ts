import { and, asc, count, eq, gte, inArray, isNull, lte } from "drizzle-orm";
import { db } from "@/lib/db";
import { analyticEvents, links, profiles } from "@/lib/db/schema";

export type DashboardProfileSummary = {
  id: string;
  slug: string;
  title: string;
  published: boolean;
  pageViews30d: number;
};

export type DashboardSummary = {
  profileCount: number;
  linkCount: number;
  totalPageViews30d: number;
  profiles: DashboardProfileSummary[];
};

function toNumber(value: number | string): number {
  return typeof value === "number" ? value : Number(value);
}

function buildLast30DaysRange() {
  const to = new Date();
  const from = new Date(to);

  from.setDate(from.getDate() - 29);
  from.setHours(0, 0, 0, 0);

  return { from, to };
}

export async function getDashboardSummary(userId: string): Promise<DashboardSummary> {
  const userProfiles = await db
    .select({
      id: profiles.id,
      slug: profiles.slug,
      title: profiles.title,
      published: profiles.published,
    })
    .from(profiles)
    .where(and(eq(profiles.userId, userId), isNull(profiles.deletedAt)))
    .orderBy(asc(profiles.createdAt));

  if (userProfiles.length === 0) {
    return {
      profileCount: 0,
      linkCount: 0,
      totalPageViews30d: 0,
      profiles: [],
    };
  }

  const profileIds = userProfiles.map((profile) => profile.id);
  const { from, to } = buildLast30DaysRange();

  const [linkCounts, pageViewCounts] = await Promise.all([
    db
      .select({
        profileId: links.profileId,
        total: count(links.id),
      })
      .from(links)
      .where(and(inArray(links.profileId, profileIds), isNull(links.deletedAt)))
      .groupBy(links.profileId),
    db
      .select({
        profileId: analyticEvents.profileId,
        total: count(analyticEvents.id),
      })
      .from(analyticEvents)
      .where(
        and(
          inArray(analyticEvents.profileId, profileIds),
          eq(analyticEvents.type, "page_view"),
          gte(analyticEvents.timestamp, from),
          lte(analyticEvents.timestamp, to),
        ),
      )
      .groupBy(analyticEvents.profileId),
  ]);

  const linkCountByProfileId = new Map(linkCounts.map((item) => [item.profileId, toNumber(item.total)]));
  const pageViewsByProfileId = new Map(pageViewCounts.map((item) => [item.profileId, toNumber(item.total)]));

  const profileSummaries = userProfiles.map((profile) => ({
    id: profile.id,
    slug: profile.slug,
    title: profile.title,
    published: profile.published,
    pageViews30d: pageViewsByProfileId.get(profile.id) ?? 0,
  }));

  const linkCount = profileSummaries.reduce((sum, profile) => {
    return sum + (linkCountByProfileId.get(profile.id) ?? 0);
  }, 0);

  const totalPageViews30d = profileSummaries.reduce((sum, profile) => {
    return sum + profile.pageViews30d;
  }, 0);

  return {
    profileCount: userProfiles.length,
    linkCount,
    totalPageViews30d,
    profiles: profileSummaries,
  };
}
