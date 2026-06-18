import type { RulesSnapshot } from "@/types";
import { SECTORS } from "@/types";

function sectorLabel(value: string): string {
  return SECTORS.find((s) => s.value === value)?.label ?? value;
}

export function RulesSummary({ rules }: { rules: RulesSnapshot }) {
  const overrides = rules.qualifying_salary_sector_overrides ?? {};
  const overrideEntries = Object.entries(overrides);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-surface-sunken bg-surface-card p-6">
        <h3 className="text-sm font-medium text-ink-faint">
          Current qualifying salary minimum
        </h3>
        <p className="mt-1 text-3xl font-semibold text-ink">
          ${rules.qualifying_salary_min.toLocaleString()}
          <span className="text-base font-normal text-ink-faint"> / month</span>
        </p>
        <p className="mt-2 text-sm text-ink-soft">
          A salary below this is treated as a hard floor. It is the one criterion
          that fails an application on its own, regardless of anything else.
        </p>

        {overrideEntries.length > 0 && (
          <div className="mt-4 border-t border-surface-sunken pt-4">
            <p className="text-sm font-medium text-ink">Sectors with a higher minimum</p>
            <ul className="mt-2 space-y-1 text-sm text-ink-soft">
              {overrideEntries.map(([sector, min]) => (
                <li key={sector} className="flex justify-between">
                  <span>{sectorLabel(sector)}</span>
                  <span className="font-medium text-ink">
                    ${Number(min).toLocaleString()}/month
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {rules.points_system_notes && (
        <GuideBlock title="How the points system works">
          {rules.points_system_notes}
        </GuideBlock>
      )}

      {rules.quota_notes && (
        <GuideBlock title="Quotas and the firm's side of it">
          {rules.quota_notes}
        </GuideBlock>
      )}
    </div>
  );
}

function GuideBlock({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-surface-sunken bg-surface-card p-6">
      <h3 className="font-semibold text-ink">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{children}</p>
    </div>
  );
}
