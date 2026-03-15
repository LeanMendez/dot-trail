import Link from "next/link";
import { cn } from "@/lib/utils";

const RANGE_OPTIONS = [
  { days: 7, label: "7d" },
  { days: 30, label: "30d" },
  { days: 90, label: "90d" },
] as const;

type DateRangePickerProps = {
  profileId: string;
  selectedDays: 7 | 30 | 90;
};

export function DateRangePicker({ profileId, selectedDays }: DateRangePickerProps) {
  return (
    <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
      {RANGE_OPTIONS.map((option) => {
        const isActive = selectedDays === option.days;

        return (
          <Link
            key={option.days}
            href={`/dashboard/profiles/${profileId}/analytics?range=${option.days}`}
            className={cn(
              "inline-flex min-h-11 items-center rounded-md px-3 py-2 text-sm font-medium transition sm:min-h-9 sm:px-2.5 sm:py-1.5 sm:text-xs",
              isActive ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
            )}
          >
            {option.label}
          </Link>
        );
      })}
    </div>
  );
}
