import Link from "next/link";

export default function PublicProfileNotFoundPage() {
  return (
    <main className="min-h-screen bg-[var(--background)] px-4 py-10 text-[var(--foreground)]">
      <div className="mx-auto flex w-full max-w-sm flex-col gap-5">
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-8 text-center shadow-sm">
          <h1 className="text-2xl font-semibold">Profile not found</h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            This profile does not exist or is not currently published.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex rounded-md bg-[var(--primary)] px-4 py-2 text-sm font-medium text-[var(--primary-foreground)]"
          >
            Go to homepage
          </Link>
        </section>

        <div className="flex justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1 text-[11px] font-medium text-[var(--muted-foreground)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
            Dot-Trail
          </span>
        </div>
      </div>
    </main>
  );
}
