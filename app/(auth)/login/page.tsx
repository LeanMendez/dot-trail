import { type Metadata } from "next";
import { redirect } from "next/navigation";
import { signInWithGoogle } from "@/lib/auth/actions";
import { getSession } from "@/lib/auth/dal";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

type LoginPageProps = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

function resolveCallbackUrl(value: string | undefined): string {
  if (!value) {
    return "/dashboard";
  }

  if (!value.startsWith("/")) {
    return "/dashboard";
  }

  return value;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const resolvedSearchParams = await searchParams;
  const callbackUrl = resolveCallbackUrl(resolvedSearchParams.callbackUrl);
  const session = await getSession();

  if (session?.user?.id) {
    redirect(callbackUrl);
  }

  return (
    <div>
      <p className="text-center text-sm text-slate-600">Sign in to manage your creator trails.</p>
      <form action={signInWithGoogle} className="mt-6">
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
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
