"use server";

import { put } from "@vercel/blob";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ZodError } from "zod";
import { getCurrentUserId } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { getProfileById, isSlugAvailable } from "@/lib/queries/profiles";
import {
  checkSlugSchema,
  createProfileSchema,
  updateProfileSchema,
} from "@/lib/validators/profile";
import { type ActionResult } from "@/lib/validators/common";

function zodError(error: ZodError): ActionResult<never> {
  return {
    success: false,
    error: "Please review the form fields.",
    fieldErrors: error.flatten().fieldErrors,
  };
}

function normalizeOptionalText(value: FormDataEntryValue | null): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const normalized = value.trim();
  return normalized.length > 0 ? normalized : undefined;
}

function parseSocialLinks(formData: FormData): Record<string, string> {
  const linksMap: Record<string, string> = {};
  const socialFields = ["twitter", "instagram", "youtube", "website"] as const;

  for (const field of socialFields) {
    const value = normalizeOptionalText(formData.get(field));

    if (value) {
      linksMap[field] = value;
    }
  }

  return linksMap;
}

function parsePublished(value: FormDataEntryValue | null): boolean | undefined {
  if (value === null) {
    return undefined;
  }

  return value === "on" || value === "true";
}

export async function createProfile(formData: FormData): Promise<ActionResult<typeof profiles.$inferSelect>> {
  try {
    const userId = await getCurrentUserId();
    const parsed = createProfileSchema.parse({
      slug: normalizeOptionalText(formData.get("slug")),
      title: normalizeOptionalText(formData.get("title")),
      bio: normalizeOptionalText(formData.get("bio")),
      themeId: normalizeOptionalText(formData.get("themeId")) ?? "default",
    });

    const available = await isSlugAvailable(parsed.slug);

    if (!available) {
      return {
        success: false,
        error: "This slug is not available.",
        fieldErrors: { slug: ["This slug is already taken or reserved"] },
      };
    }

    const [profile] = await db
      .insert(profiles)
      .values({
        userId,
        slug: parsed.slug,
        title: parsed.title,
        bio: parsed.bio,
        themeId: parsed.themeId,
      })
      .returning();

    if (!profile) {
      return { success: false, error: "Profile could not be created." };
    }

    revalidatePath("/dashboard/profiles");

    return { success: true, data: profile };
  } catch (error) {
    if (error instanceof ZodError) {
      return zodError(error);
    }

    return { success: false, error: "Unexpected error while creating profile." };
  }
}

export async function updateProfile(formData: FormData): Promise<ActionResult<typeof profiles.$inferSelect>> {
  try {
    const userId = await getCurrentUserId();
    const profileId = normalizeOptionalText(formData.get("id"));

    if (!profileId) {
      return { success: false, error: "Profile id is required." };
    }

    const existingProfile = await getProfileById(profileId, userId);

    if (!existingProfile) {
      return { success: false, error: "Profile not found." };
    }

    const slug = normalizeOptionalText(formData.get("slug"));
    const socialLinks = parseSocialLinks(formData);

    const parsed = updateProfileSchema.parse({
      id: profileId,
      slug,
      title: normalizeOptionalText(formData.get("title")),
      bio: normalizeOptionalText(formData.get("bio")),
      themeId: normalizeOptionalText(formData.get("themeId")),
      published: parsePublished(formData.get("published")),
      seoTitle: normalizeOptionalText(formData.get("seoTitle")),
      seoDescription: normalizeOptionalText(formData.get("seoDescription")),
      socialLinks,
    });

    if (parsed.slug) {
      const available = await isSlugAvailable(parsed.slug, parsed.id);

      if (!available) {
        return {
          success: false,
          error: "This slug is not available.",
          fieldErrors: { slug: ["This slug is already taken or reserved"] },
        };
      }
    }

    const [updatedProfile] = await db
      .update(profiles)
      .set({
        slug: parsed.slug ?? existingProfile.slug,
        title: parsed.title ?? existingProfile.title,
        bio: parsed.bio,
        themeId: parsed.themeId ?? existingProfile.themeId,
        published: parsed.published ?? existingProfile.published,
        seoTitle: parsed.seoTitle,
        seoDescription: parsed.seoDescription,
        socialLinks: parsed.socialLinks ?? {},
      })
      .where(and(eq(profiles.id, existingProfile.id), eq(profiles.userId, userId)))
      .returning();

    if (!updatedProfile) {
      return { success: false, error: "Profile could not be updated." };
    }

    revalidatePath("/dashboard/profiles");
    revalidatePath(`/dashboard/profiles/${existingProfile.id}`);
    revalidatePath(`/${existingProfile.slug}`);
    revalidatePath(`/${updatedProfile.slug}`);

    return { success: true, data: updatedProfile };
  } catch (error) {
    if (error instanceof ZodError) {
      return zodError(error);
    }

    return { success: false, error: "Unexpected error while updating profile." };
  }
}

export async function deleteProfile(profileId: string): Promise<ActionResult<{ id: string }>> {
  try {
    const userId = await getCurrentUserId();
    const existingProfile = await getProfileById(profileId, userId);

    if (!existingProfile) {
      return { success: false, error: "Profile not found." };
    }

    await db
      .update(profiles)
      .set({ deletedAt: new Date(), published: false })
      .where(and(eq(profiles.id, profileId), eq(profiles.userId, userId)));

    revalidatePath("/dashboard/profiles");
    revalidatePath(`/${existingProfile.slug}`);

    return { success: true, data: { id: profileId } };
  } catch {
    return { success: false, error: "Unexpected error while deleting profile." };
  }
}

export async function uploadAvatar(
  formData: FormData,
): Promise<ActionResult<{ profileId: string; avatarUrl: string }>> {
  try {
    const userId = await getCurrentUserId();
    const profileId = normalizeOptionalText(formData.get("profileId"));
    const file = formData.get("avatar");

    if (!profileId || !(file instanceof File)) {
      return { success: false, error: "Invalid upload payload." };
    }

    const existingProfile = await getProfileById(profileId, userId);

    if (!existingProfile) {
      return { success: false, error: "Profile not found." };
    }

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return { success: false, error: "BLOB_READ_WRITE_TOKEN is missing in environment variables." };
    }

    if (!file.type.startsWith("image/")) {
      return { success: false, error: "Please upload a valid image file." };
    }

    if (file.size > 2 * 1024 * 1024) {
      return { success: false, error: "Avatar must be under 2MB." };
    }

    const blob = await put(`avatars/${profileId}-${Date.now()}-${file.name}`, file, {
      access: "public",
      addRandomSuffix: true,
    });

    await db
      .update(profiles)
      .set({ avatarUrl: blob.url })
      .where(and(eq(profiles.id, profileId), eq(profiles.userId, userId)));

    revalidatePath("/dashboard/profiles");
    revalidatePath(`/dashboard/profiles/${profileId}`);
    revalidatePath(`/${existingProfile.slug}`);

    return {
      success: true,
      data: {
        profileId,
        avatarUrl: blob.url,
      },
    };
  } catch {
    return { success: false, error: "Unexpected error while uploading avatar." };
  }
}

export async function toggleProfilePublished(profileId: string): Promise<ActionResult<typeof profiles.$inferSelect>> {
  try {
    const userId = await getCurrentUserId();
    const existingProfile = await getProfileById(profileId, userId);

    if (!existingProfile) {
      return { success: false, error: "Profile not found." };
    }

    const [updatedProfile] = await db
      .update(profiles)
      .set({ published: !existingProfile.published })
      .where(and(eq(profiles.id, profileId), eq(profiles.userId, userId)))
      .returning();

    if (!updatedProfile) {
      return { success: false, error: "Could not update publication status." };
    }

    revalidatePath("/dashboard/profiles");
    revalidatePath(`/dashboard/profiles/${profileId}`);
    revalidatePath(`/${existingProfile.slug}`);

    return { success: true, data: updatedProfile };
  } catch {
    return { success: false, error: "Unexpected error while toggling profile status." };
  }
}

export async function checkSlugAvailability(slug: string, excludeProfileId?: string) {
  const parsed = checkSlugSchema.safeParse({ slug, excludeProfileId });

  if (!parsed.success) {
    return {
      available: false,
      error: parsed.error.issues[0]?.message ?? "Invalid slug",
    };
  }

  const available = await isSlugAvailable(parsed.data.slug, parsed.data.excludeProfileId);

  return {
    available,
    error: available ? null : "Slug is already used or reserved",
  };
}

export async function deleteProfileAndRedirect(profileId: string) {
  const result = await deleteProfile(profileId);

  if (result.success) {
    redirect("/dashboard/profiles");
  }

  return result;
}
