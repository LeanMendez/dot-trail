function SkeletonBlock({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-xl bg-slate-200 ${className}`} />;
}

export default function LoadingProfileDetailPage() {
  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <SkeletonBlock className="h-8 w-44" />
        <SkeletonBlock className="h-4 w-96" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <SkeletonBlock className="h-[34rem] w-full" />

        <div className="space-y-4">
          <SkeletonBlock className="h-36 w-full" />
          <SkeletonBlock className="h-32 w-full" />
          <SkeletonBlock className="h-36 w-full" />
          <SkeletonBlock className="h-36 w-full" />
        </div>
      </div>
    </section>
  );
}
