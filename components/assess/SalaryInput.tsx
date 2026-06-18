"use client";

import { looksLikeSalaryTypo } from "@/lib/scoring";

export function SalaryInput({
  value,
  onChange,
  qualifyingMin,
}: {
  value: string;
  onChange: (value: string) => void;
  qualifyingMin: number | null;
}) {
  const numeric = Number(value);
  const showTypoHint = value !== "" && looksLikeSalaryTypo(numeric);
  const likelyMeant = showTypoHint ? numeric * 10 : 0;

  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-ink">
        What is the monthly salary in the offer?
      </label>
      <p className="mb-3 text-sm text-ink-faint">
        Use the fixed monthly basic salary in Singapore dollars, before bonuses.
        {qualifyingMin
          ? ` The current qualifying minimum is around $${qualifyingMin.toLocaleString()}/month.`
          : ""}
      </p>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint">
          $
        </span>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="3200"
          className="w-full rounded-lg border border-surface-sunken bg-surface-card py-2.5 pl-7 pr-16 text-ink outline-none focus:border-brand-500"
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-ink-faint">
          / month
        </span>
      </div>
      {showTypoHint && (
        <p className="mt-2 rounded-md bg-band-borderline/10 px-3 py-2 text-sm text-band-borderline">
          That seems low for a monthly salary. Did you mean $
          {likelyMeant.toLocaleString()}?
        </p>
      )}
    </div>
  );
}
