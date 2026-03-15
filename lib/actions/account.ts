"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { signOut } from "@/lib/auth/config";
import { getCurrentUserId } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { type ActionResult } from "@/lib/validators/common";
import { updateAccountSchema } from "@/lib/validators/account";

function zodError(error: ZodError): ActionResult<never> {
  return {
    success: false,
    error: "Please review the form fields.",
    fieldErrors: error.flatten().fieldErrors,
  };
}

export async function updateAccount(formData: FormData): Promise<ActionResult<{ name: string }>> {
  try {
    const userId = await getCurrentUserId();
    const parsed = updateAccountSchema.parse({
      name: formData.get("name"),
    });

    const [updatedUser] = await db
      .update(users)
      .set({ name: parsed.name })
      .where(eq(users.id, userId))
      .returning({ id: users.id, name: users.name });

    if (!updatedUser) {
      return { success: false, error: "Could not update account." };
    }

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/settings");

    return { success: true, data: { name: updatedUser.name ?? parsed.name } };
  } catch (error) {
    if (error instanceof ZodError) {
      return zodError(error);
    }

    return { success: false, error: "Unexpected error while updating account." };
  }
}

export async function deleteAccount(): Promise<ActionResult<{ id: string }>> {
  const userId = await getCurrentUserId();

  try {
    await db.delete(users).where(eq(users.id, userId));
  } catch {
    return { success: false, error: "Unexpected error while deleting account." };
  }

  await signOut({ redirectTo: "/login" });

  return { success: true, data: { id: userId } };
}
