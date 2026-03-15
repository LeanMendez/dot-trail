import { type TimeSeriesPoint } from "@/lib/queries/analytics";

type PageViewsChartProps = {
  data: TimeSeriesPoint[];
  rangeLabel: string;
};

function formatDayLabel(value: string): string {
  const date = new Date(`${value}T00:00:00.000Z`);

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function PageViewsChart({ data, rangeLabel }: PageViewsChartProps) {
  if (data.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
        No page-view data for the selected period.
      </div>
    );
  }

  const maxValue = Math.max(...data.map((item) => item.count), 1);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-900">Page views ({rangeLabel})</h2>
      <div className="relative mt-5">
        <div className="flex h-48 items-end gap-2 overflow-x-auto pb-2 pr-8">
          {data.map((item) => {
            const heightPercent = Math.max((item.count / maxValue) * 100, item.count > 0 ? 8 : 0);

            return (
              <div key={item.date} className="flex min-w-6 flex-col items-center justify-end gap-2 sm:min-w-8">
                <span className="text-[10px] text-slate-500">{item.count}</span>
                <div
                  className="w-5 rounded-t-md bg-blue-500 sm:w-7"
                  style={{
                    height: `${heightPercent}%`,
                  }}
                />
                <span className="text-[10px] text-slate-500">{formatDayLabel(item.date)}</span>
              </div>
            );
          })}
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white to-transparent" />
      </div>
    </section>
  );
}
