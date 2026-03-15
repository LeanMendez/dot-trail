import { type RankedLink } from "@/lib/queries/analytics";

type TopLinksTableProps = {
  links: RankedLink[];
};

export function TopLinksTable({ links }: TopLinksTableProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-900">Top links</h2>

      {links.length === 0 ? (
        <p className="mt-4 text-sm text-slate-600">No click data yet.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                <th className="py-2">Link</th>
                <th className="hidden py-2 sm:table-cell">URL</th>
                <th className="py-2 text-right">Clicks</th>
              </tr>
            </thead>
            <tbody>
              {links.map((item) => (
                <tr key={item.linkId} className="border-b border-slate-100">
                  <td className="py-3 font-medium text-slate-900">{item.title}</td>
                  <td className="hidden max-w-56 truncate py-3 text-slate-600 sm:table-cell">{item.url}</td>
                  <td className="py-3 text-right text-slate-900">{item.clickCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
