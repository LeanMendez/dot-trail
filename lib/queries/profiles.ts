import { and, asc, count, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { links, profiles } from "@/lib/db/schema";
import { RESERVED_SLUGS } from "@/lib/validators/common";

export type ProfileWithStats = typeof profiles.$inferSelect & {
  linkCount: number;
};

export async function getUserProfiles(userId: string): Promise<ProfileWithStats[]> {
  const userProfiles = await db
    .select()
    .from(profiles)
    .where(and(eq(profiles.userId, userId), isNull(profiles.deletedAt)))
    .orderBy(asc(profiles.createdAt));

  if (userProfiles.length === 0) {
    return [];
  }

  const counts = await db
    .select({
      profileId: links.profileId,
      total: count(links.id),
    })
    .from(links)
    .where(and(inArray(links.profileId, userProfiles.map((profile) => profile.id)), isNull(links.deletedAt)))
    .groupBy(links.profileId);

  const countByProfileId = new Map(counts.map((item) => [item.profileId, item.total]));

  return userProfiles.map((profile) => ({
    ...profile,
    linkCount: countByProfileId.get(profile.id) ?? 0,
  }));
}

export async function getProfileById(profileId: string, userId: string) {
  const [profile] = await db
    .select()
    .from(profiles)
    .where(and(eq(profiles.id, profileId), eq(profiles.userId, userId), isNull(profiles.deletedAt)))
    .limit(1);

  return profile ?? null;
}

export async function getProfileBySlug(slug: string) {
  const [profile] = await db
    .select()
    .from(profiles)
    .where(and(eq(profiles.slug, slug), eq(profiles.published, true), isNull(profiles.deletedAt)))
    .limit(1);

  return profile ?? null;
}

export async function getProfileBySlugRaw(slug: string) {
  const [profile] = await db
    .select()
    .from(profiles)
    .where(and(eq(profiles.slug, slug), isNull(profiles.deletedAt)))
    .limit(1);

  return profile ?? null;
}

export async function getPublishedProfileSlugs(): Promise<string[]> {
  const rows = await db
    .select({ slug: profiles.slug })
    .from(profiles)
    .where(and(eq(profiles.published, true), isNull(profiles.deletedAt)))
    .orderBy(asc(profiles.createdAt));

  return rows.map((row) => row.slug);
}

export async function isSlugAvailable(slug: string, excludeProfileId?: string): Promise<boolean> {
  if (RESERVED_SLUGS.has(slug)) {
    return false;
  }

  const [existing] = await db.select().from(profiles).where(eq(profiles.slug, slug)).limit(1);

  if (!existing) {
    return true;
  }

  if (excludeProfileId && existing.id === excludeProfileId) {
    return true;
  }

  return false;
}
