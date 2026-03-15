"use server";

import { and, eq } from "drizzle-orm";
import { ZodError } from "zod";
import { db } from "@/lib/db";
import { analyticEvents, profiles } from "@/lib/db/schema";
import { type ActionResult } from "@/lib/validators/common";
import { recordEventSchema } from "@/lib/validators/analytics";

function zodError(error: ZodError): ActionResult<never> {
  return {
    success: false,
    error: "Invalid analytics payload.",
    fieldErrors: error.flatten().fieldErrors,
  };
}

function parseDevice(userAgent: string): string {
  const value = userAgent.toLowerCase();

  if (value.includes("mobile") || value.includes("android") || value.includes("iphone")) {
    return "mobile";
  }

  return "desktop";
}

function parseBrowser(userAgent: string): string {
  const value = userAgent.toLowerCase();

  if (value.includes("edg/")) {
    return "edge";
  }

  if (value.includes("chrome/") && !value.includes("edg/")) {
    return "chrome";
  }

  if (value.includes("firefox/")) {
    return "firefox";
  }

  if (value.includes("safari/") && !value.includes("chrome/")) {
    return "safari";
  }

  return "unknown";
}

function parseOs(userAgent: string): string {
  const value = userAgent.toLowerCase();

  if (value.includes("windows")) {
    return "windows";
  }

  if (value.includes("android")) {
    return "android";
  }

  if (value.includes("iphone") || value.includes("ipad") || value.includes("ios")) {
    return "ios";
  }

  if (value.includes("mac os") || value.includes("macintosh")) {
    return "macos";
  }

  if (value.includes("linux")) {
    return "linux";
  }

  return "unknown";
}

export async function recordEvent(
  input: unknown,
  headers: Headers,
): Promise<ActionResult<typeof analyticEvents.$inferSelect>> {
  try {
    const parsed = recordEventSchema.parse(input);

    const [profile] = await db
      .select()
      .from(profiles)
      .where(and(eq(profiles.id, parsed.profileId), eq(profiles.published, true)))
      .limit(1);

    if (!profile) {
      return { success: false, error: "Profile not found or unpublished." };
    }

    const userAgent = headers.get("user-agent") ?? "";
    const countryHeader = headers.get("x-vercel-ip-country");
    const country = countryHeader?.trim().slice(0, 2).toUpperCase() || null;
    const referrer = parsed.referrer ?? headers.get("referer") ?? null;

    const [event] = await db
      .insert(analyticEvents)
      .values({
        profileId: parsed.profileId,
        linkId: parsed.linkId ?? null,
        type: parsed.type,
        referrer,
        country,
        device: parseDevice(userAgent),
        browser: parseBrowser(userAgent),
        os: parseOs(userAgent),
      })
      .returning();

    if (!event) {
      return { success: false, error: "Could not record analytics event." };
    }

    return { success: true, data: event };
  } catch (error) {
    if (error instanceof ZodError) {
      return zodError(error);
    }

    return { success: false, error: "Unexpected error while recording analytics event." };
  }
}
