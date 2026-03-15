type SummaryCardsProps = {
  totalPageViews: number;
  totalLinkClicks: number;
};

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function SummaryCards({ totalPageViews, totalLinkClicks }: SummaryCardsProps) {
  const clickThroughRate = totalPageViews > 0 ? (totalLinkClicks / totalPageViews) * 100 : 0;

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Page views</p>
        <p className="mt-2 text-2xl font-semibold text-slate-900">{formatNumber(totalPageViews)}</p>
      </article>

      <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Link clicks</p>
        <p className="mt-2 text-2xl font-semibold text-slate-900">{formatNumber(totalLinkClicks)}</p>
      </article>

      <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">CTR</p>
        <p className="mt-2 text-2xl font-semibold text-slate-900">{clickThroughRate.toFixed(1)}%</p>
      </article>
    </div>
  );
}
