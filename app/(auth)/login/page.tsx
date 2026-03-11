import { redirect } from "next/navigation";
import { signInWithGoogle } from "@/lib/auth/actions";
import { getSession } from "@/lib/auth/dal";

export default async function LoginPage() {
  const session = await getSession();

  if (session?.user?.id) {
    redirect("/dashboard");
  }

  return (
    <div>
      <p className="text-center text-sm text-slate-600">Sign in to manage your creator trails.</p>
      <form action={signInWithGoogle} className="mt-6">
        <button
          type="submit"
          className="w-full rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          Continue with Google
        </button>
      </form>
    </div>
  );
}
