export function ImprovementTips({ tips }: { tips: string[] }) {
  if (!tips.length) return null;

  return (
    <div>
      <h2 className="mb-3 text-lg font-semibold text-ink">
        What would strengthen this
      </h2>
      <ul className="space-y-2.5">
        {tips.map((tip, i) => (
          <li
            key={i}
            className="flex gap-3 rounded-lg border border-surface-sunken bg-surface-card px-4 py-3 text-sm text-ink-soft"
          >
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">
              {i + 1}
            </span>
            {tip}
          </li>
        ))}
      </ul>
    </div>
  );
}
