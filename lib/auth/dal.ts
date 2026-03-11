import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/config";

export async function getSession() {
  return auth();
}

export async function verifySession() {
  const session = await getSession();

  if (!session?.user?.id) {
    redirect("/login");
  }

  return session;
}

export async function getCurrentUserId() {
  const session = await verifySession();
  const userId = session.user?.id;

  if (!userId) {
    redirect("/login");
  }

  return userId;
}
