import type { CriterionResult, CriterionStatus } from "@/types";

const STATUS_META: Record<
  CriterionStatus,
  { label: string; dot: string; text: string }
> = {
  pass: { label: "In your favour", dot: "bg-band-good", text: "text-band-strong" },
  borderline: {
    label: "Borderline",
    dot: "bg-band-borderline",
    text: "text-band-borderline",
  },
  fail: { label: "Working against you", dot: "bg-band-low", text: "text-band-low" },
};

export function CriteriaBreakdown({ items }: { items: CriterionResult[] }) {
  if (!items.length) return null;

  return (
    <div>
      <h2 className="mb-3 text-lg font-semibold text-ink">What is driving this</h2>
      <ul className="divide-y divide-surface-sunken rounded-lg border border-surface-sunken bg-surface-card">
        {items.map((item, i) => {
          const meta = STATUS_META[item.status];
          return (
            <li key={i} className="flex gap-3 px-4 py-3.5">
              <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${meta.dot}`} />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-ink">{item.criterion}</span>
                  <span className={`text-xs font-medium ${meta.text}`}>
                    {meta.label}
                  </span>
                </div>
                <p className="mt-0.5 text-sm text-ink-soft">{item.note}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
