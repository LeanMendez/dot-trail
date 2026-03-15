import { and, asc, eq, gt, isNull, lte, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { links } from "@/lib/db/schema";
import { getProfileById } from "@/lib/queries/profiles";

export async function getProfileLinks(profileId: string, userId: string) {
  const profile = await getProfileById(profileId, userId);

  if (!profile) {
    return [];
  }

  return db
    .select()
    .from(links)
    .where(and(eq(links.profileId, profileId), isNull(links.deletedAt)))
    .orderBy(asc(links.position));
}

export async function getLinkById(linkId: string, userId: string) {
  const [link] = await db
    .select()
    .from(links)
    .where(and(eq(links.id, linkId), isNull(links.deletedAt)))
    .limit(1);

  if (!link) {
    return null;
  }

  const profile = await getProfileById(link.profileId, userId);

  if (!profile) {
    return null;
  }

  return link;
}

export async function getActiveLinksForProfile(profileId: string, now = new Date()) {
  return db
    .select()
    .from(links)
    .where(
      and(
        eq(links.profileId, profileId),
        isNull(links.deletedAt),
        eq(links.published, true),
        or(isNull(links.startsAt), lte(links.startsAt, now)),
        or(isNull(links.endsAt), gt(links.endsAt, now)),
      ),
    )
    .orderBy(asc(links.position));
}
