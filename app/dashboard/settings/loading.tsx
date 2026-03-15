function SkeletonBlock({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-xl bg-slate-200 ${className}`} />;
}

export default function LoadingSettingsPage() {
  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <SkeletonBlock className="h-8 w-32" />
        <SkeletonBlock className="h-4 w-72" />
      </div>

      <SkeletonBlock className="h-52 w-full" />
    </section>
  );
}
