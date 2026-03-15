import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

type EnsureTestUserInput = {
  email: string;
  name: string;
};

export type TestUser = {
  id: string;
  email: string;
  name: string;
  image: string;
};

function buildDeterministicTestUserId(email: string): string {
  const hash = createHash("sha256").update(`e2e-test-${email}`).digest("hex").slice(0, 24);
  return `e2e-test-${hash}`;
}

export async function ensureTestUser(input: EnsureTestUserInput): Promise<TestUser> {
  const id = buildDeterministicTestUserId(input.email);
  const image = "https://avatar.vercel.sh/e2e-user";

  await db
    .insert(users)
    .values({
      id,
      email: input.email,
      name: input.name,
      image,
    })
    .onConflictDoUpdate({
      target: users.email,
      set: {
        name: input.name,
        image,
      },
    });

  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      image: users.image,
    })
    .from(users)
    .where(eq(users.email, input.email))
    .limit(1);

  if (!user || !user.email || !user.name || !user.image) {
    throw new Error("Could not ensure E2E test user.");
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    image: user.image,
  };
}
