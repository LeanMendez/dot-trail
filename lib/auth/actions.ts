"use server";

import { signIn, signOut } from "@/lib/auth/config";

function resolveCallbackUrl(value: FormDataEntryValue | null): string {
  if (typeof value !== "string") {
    return "/dashboard";
  }

  const normalized = value.trim();

  if (!normalized.startsWith("/")) {
    return "/dashboard";
  }

  return normalized;
}

export async function signInWithGoogle(formData: FormData) {
  await signIn("google", { redirectTo: resolveCallbackUrl(formData.get("callbackUrl")) });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/login" });
}
