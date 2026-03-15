import { type BreakdownItem } from "@/lib/queries/analytics";

type BreakdownListProps = {
  title: string;
  items: BreakdownItem[];
};

export function BreakdownList({ title, items }: BreakdownListProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-slate-600">No data yet.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {items.map((item) => (
            <li key={item.label} className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2">
              <span className="truncate text-sm text-slate-700">{item.label}</span>
              <span className="text-sm font-medium text-slate-900">{item.count}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
