import { createHash } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { chromium, type FullConfig } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../lib/db";
import { links, profiles, users } from "../lib/db/schema";

const STORAGE_STATE_PATH = "e2e/.auth/storageState.json";
const SEEDED_PROFILE_SLUG = "e2e-profile";

function buildDeterministicId(namespace: string, value: string): string {
  const hash = createHash("sha256").update(`${namespace}-${value}`).digest("hex").slice(0, 24);
  return `${namespace}-${hash}`;
}

async function ensureQaData(testEmail: string, testName: string) {
  const deterministicUserId = buildDeterministicId("e2e-test-user", testEmail);
  const profileId = buildDeterministicId("e2e-test-profile", testEmail);

  await db
    .insert(users)
    .values({
      id: deterministicUserId,
      email: testEmail,
      name: testName,
      image: "https://avatar.vercel.sh/e2e-user",
    })
    .onConflictDoUpdate({
      target: users.email,
      set: {
        name: testName,
        image: "https://avatar.vercel.sh/e2e-user",
      },
    });

  const [user] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, testEmail))
    .limit(1);

  if (!user?.id) {
    throw new Error("Could not resolve E2E test user id after upsert.");
  }

  const userId = user.id;

  await db
    .insert(profiles)
    .values({
      id: profileId,
      userId,
      slug: SEEDED_PROFILE_SLUG,
      title: "E2E Seed Profile",
      bio: "Seeded profile used by automated QA for authenticated route coverage.",
      themeId: "default",
      published: true,
      socialLinks: {
        website: "https://example.com",
        twitter: "https://x.com/e2e_profile",
      },
      seoTitle: "E2E Seed Profile | Dot-Trail",
      seoDescription: "Seed profile for automated QA.",
      deletedAt: null,
    })
    .onConflictDoUpdate({
      target: profiles.slug,
      set: {
        userId,
        title: "E2E Seed Profile",
        bio: "Seeded profile used by automated QA for authenticated route coverage.",
        themeId: "default",
        published: true,
        socialLinks: {
          website: "https://example.com",
          twitter: "https://x.com/e2e_profile",
        },
        seoTitle: "E2E Seed Profile | Dot-Trail",
        seoDescription: "Seed profile for automated QA.",
        deletedAt: null,
      },
    });

  const seededLinks = [
    {
      id: buildDeterministicId("e2e-test-link", `${testEmail}-1`),
      title: "Portfolio",
      url: "https://example.com/portfolio",
      position: 0,
    },
    {
      id: buildDeterministicId("e2e-test-link", `${testEmail}-2`),
      title: "Newsletter",
      url: "https://example.com/newsletter",
      position: 1,
    },
  ] as const;

  for (const link of seededLinks) {
    await db
      .insert(links)
      .values({
        id: link.id,
        profileId,
        title: link.title,
        url: link.url,
        icon: null,
        position: link.position,
        published: true,
        startsAt: null,
        endsAt: null,
        deletedAt: null,
      })
      .onConflictDoUpdate({
        target: links.id,
        set: {
          profileId,
          title: link.title,
          url: link.url,
          position: link.position,
          published: true,
          deletedAt: null,
        },
      });
  }

  const existingLinks = await db.select({ id: links.id }).from(links).where(eq(links.profileId, profileId));
  const seededIds = new Set(seededLinks.map((link) => link.id));

  for (const link of existingLinks) {
    if (!seededIds.has(link.id)) {
      await db.update(links).set({ deletedAt: new Date(), published: false }).where(eq(links.id, link.id));
    }
  }

  return {
    userId,
    profileId,
    profileSlug: SEEDED_PROFILE_SLUG,
  };
}

function getBaseUrl(config: FullConfig): string {
  const project = config.projects[0];
  const baseURL = project?.use.baseURL;

  if (typeof baseURL === "string") {
    return baseURL;
  }

  return "http://localhost:3000";
}

export default async function globalSetup(config: FullConfig): Promise<void> {
  const email = process.env.E2E_TEST_USER_EMAIL;
  const secret = process.env.E2E_TEST_SECRET;
  const name = process.env.E2E_TEST_USER_NAME || "E2E Test User";

  if (!email || !secret) {
    throw new Error("E2E_TEST_USER_EMAIL and E2E_TEST_SECRET are required to run Playwright E2E tests.");
  }

  await ensureQaData(email, name);

  const baseUrl = getBaseUrl(config);
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  const csrfResponse = await context.request.get(`${baseUrl}/api/auth/csrf`);
  const csrfPayload = (await csrfResponse.json()) as { csrfToken?: string };
  const csrfToken = csrfPayload.csrfToken;

  if (!csrfToken) {
    throw new Error("Could not retrieve Auth.js CSRF token for E2E login.");
  }

  await context.request.post(`${baseUrl}/api/auth/callback/e2e-credentials`, {
    form: {
      csrfToken,
      email,
      secret,
      callbackUrl: "/dashboard",
    },
  });

  await page.goto(`${baseUrl}/dashboard`);

  if (!page.url().includes("/dashboard")) {
    throw new Error(`E2E credentials login failed. Current URL: ${page.url()}`);
  }

  await mkdir("e2e/.auth", { recursive: true });
  await context.storageState({ path: STORAGE_STATE_PATH });

  await browser.close();
}
