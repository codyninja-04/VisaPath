"use client";

import { SECTORS } from "@/types";

export function SectorSelector({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-ink">
        Which sector is the company in?
      </label>
      <p className="mb-3 text-sm text-ink-faint">
        The sector matters because quota rules and, in some cases, the qualifying
        salary differ between industries.
      </p>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-surface-sunken bg-surface-card px-3 py-2.5 text-ink outline-none focus:border-brand-500"
      >
        <option value="" disabled>
          Select a sector
        </option>
        {SECTORS.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
    </div>
  );
}
