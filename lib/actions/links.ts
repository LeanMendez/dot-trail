"use server";

import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getCurrentUserId } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { links } from "@/lib/db/schema";
import { getLinkById } from "@/lib/queries/links";
import { getProfileById } from "@/lib/queries/profiles";
import { type ActionResult } from "@/lib/validators/common";

function getOptionalText(value: FormDataEntryValue | null): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const normalized = value.trim();
  return normalized.length > 0 ? normalized : undefined;
}

function parseDate(value: FormDataEntryValue | null): Date | null | undefined {
  if (typeof value !== "string" || value.trim().length === 0) {
    return undefined;
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed;
}

function parsePublished(value: FormDataEntryValue | null): boolean | undefined {
  if (value === null) {
    return undefined;
  }

  return value === "true" || value === "on";
}

export async function createLink(formData: FormData): Promise<ActionResult<typeof links.$inferSelect>> {
  try {
    const userId = await getCurrentUserId();
    const profileId = getOptionalText(formData.get("profileId"));
    const title = getOptionalText(formData.get("title"));
    const url = getOptionalText(formData.get("url"));
    const icon = getOptionalText(formData.get("icon"));
    const startsAt = parseDate(formData.get("startsAt"));
    const endsAt = parseDate(formData.get("endsAt"));

    if (!profileId || !title || !url) {
      return { success: false, error: "Profile, title, and URL are required." };
    }

    const profile = await getProfileById(profileId, userId);

    if (!profile) {
      return { success: false, error: "Profile not found." };
    }

    if (startsAt === null || endsAt === null) {
      return { success: false, error: "Schedule dates are invalid." };
    }

    if (startsAt && endsAt && startsAt >= endsAt) {
      return { success: false, error: "startsAt must be before endsAt." };
    }

    const lastPositionRows = await db
      .select({ position: links.position })
      .from(links)
      .where(eq(links.profileId, profileId))
      .orderBy(desc(links.position));

    const nextPosition = (lastPositionRows[0]?.position ?? -1) + 1;

    const [createdLink] = await db
      .insert(links)
      .values({
        profileId,
        title,
        url,
        icon,
        published: parsePublished(formData.get("published")) ?? true,
        startsAt: startsAt ?? null,
        endsAt: endsAt ?? null,
        position: nextPosition,
      })
      .returning();

    if (!createdLink) {
      return { success: false, error: "Could not create link." };
    }

    revalidatePath(`/dashboard/profiles/${profileId}`);
    revalidatePath(`/dashboard/profiles/${profileId}/links`);
    revalidatePath(`/${profile.slug}`);

    return { success: true, data: createdLink };
  } catch {
    return { success: false, error: "Unexpected error while creating link." };
  }
}

export async function updateLink(formData: FormData): Promise<ActionResult<typeof links.$inferSelect>> {
  try {
    const userId = await getCurrentUserId();

    const id = getOptionalText(formData.get("id"));
    const profileId = getOptionalText(formData.get("profileId"));

    if (!id || !profileId) {
      return { success: false, error: "Link id and profile id are required." };
    }

    const existingLink = await getLinkById(id, userId);

    if (!existingLink) {
      return { success: false, error: "Link not found or not accessible." };
    }

    const startsAt = parseDate(formData.get("startsAt"));
    const endsAt = parseDate(formData.get("endsAt"));

    if (startsAt === null || endsAt === null) {
      return { success: false, error: "Schedule dates are invalid." };
    }

    if (startsAt && endsAt && startsAt >= endsAt) {
      return { success: false, error: "startsAt must be before endsAt." };
    }

    const [updatedLink] = await db
      .update(links)
      .set({
        title: getOptionalText(formData.get("title")),
        url: getOptionalText(formData.get("url")),
        icon: getOptionalText(formData.get("icon")),
        published: parsePublished(formData.get("published")),
        startsAt: startsAt ?? null,
        endsAt: endsAt ?? null,
      })
      .where(and(eq(links.id, id), eq(links.profileId, profileId)))
      .returning();

    if (!updatedLink) {
      return { success: false, error: "Link not found." };
    }

    revalidatePath(`/dashboard/profiles/${profileId}`);
    revalidatePath(`/dashboard/profiles/${profileId}/links`);

    return { success: true, data: updatedLink };
  } catch {
    return { success: false, error: "Unexpected error while updating link." };
  }
}

export async function deleteLink(linkId: string): Promise<ActionResult<{ id: string }>> {
  try {
    const userId = await getCurrentUserId();

    const existingLink = await getLinkById(linkId, userId);

    if (!existingLink) {
      return { success: false, error: "Link not found or not accessible." };
    }

    await db.delete(links).where(eq(links.id, linkId));

    revalidatePath("/dashboard/profiles");

    return { success: true, data: { id: linkId } };
  } catch {
    return { success: false, error: "Unexpected error while deleting link." };
  }
}

export async function reorderLinks(profileId: string, linkIds: string[]): Promise<ActionResult<{ profileId: string }>> {
  try {
    const userId = await getCurrentUserId();

    if (!profileId || linkIds.length === 0) {
      return { success: false, error: "Profile id and link ids are required." };
    }

    const profile = await getProfileById(profileId, userId);

    if (!profile) {
      return { success: false, error: "Profile not found or not accessible." };
    }

    for (const [position, linkId] of linkIds.entries()) {
      await db
        .update(links)
        .set({ position })
        .where(and(eq(links.id, linkId), eq(links.profileId, profileId)));
    }

    revalidatePath(`/dashboard/profiles/${profileId}`);
    revalidatePath(`/dashboard/profiles/${profileId}/links`);

    return { success: true, data: { profileId } };
  } catch {
    return { success: false, error: "Unexpected error while reordering links." };
  }
}

export async function toggleLinkPublished(linkId: string): Promise<ActionResult<typeof links.$inferSelect>> {
  try {
    const userId = await getCurrentUserId();

    const accessibleLink = await getLinkById(linkId, userId);

    if (!accessibleLink) {
      return { success: false, error: "Link not found or not accessible." };
    }

    const [existingLink] = await db.select().from(links).where(eq(links.id, linkId)).limit(1);

    if (!existingLink) {
      return { success: false, error: "Link not found." };
    }

    const [updatedLink] = await db
      .update(links)
      .set({ published: !existingLink.published })
      .where(eq(links.id, linkId))
      .returning();

    if (!updatedLink) {
      return { success: false, error: "Could not update link status." };
    }

    revalidatePath(`/dashboard/profiles/${existingLink.profileId}`);
    revalidatePath(`/dashboard/profiles/${existingLink.profileId}/links`);

    return { success: true, data: updatedLink };
  } catch {
    return { success: false, error: "Unexpected error while toggling link publication." };
  }
}
