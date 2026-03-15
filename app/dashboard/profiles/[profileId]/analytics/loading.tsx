function SkeletonBlock({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-xl bg-slate-200 ${className}`} />;
}

export default function LoadingProfileAnalyticsPage() {
  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <SkeletonBlock className="h-8 w-40" />
        <SkeletonBlock className="h-4 w-72" />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <SkeletonBlock className="h-24 w-full" />
        <SkeletonBlock className="h-24 w-full" />
        <SkeletonBlock className="h-24 w-full" />
      </div>

      <SkeletonBlock className="h-72 w-full" />
      <SkeletonBlock className="h-64 w-full" />

      <div className="grid gap-4 lg:grid-cols-2">
        <SkeletonBlock className="h-52 w-full" />
        <SkeletonBlock className="h-52 w-full" />
        <SkeletonBlock className="h-52 w-full" />
        <SkeletonBlock className="h-52 w-full" />
      </div>
    </section>
  );
}
