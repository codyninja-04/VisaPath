"use client";

import { QUALIFICATIONS, type Qualification } from "@/types";

export function QualificationPicker({
  value,
  onChange,
}: {
  value: Qualification | "";
  onChange: (value: Qualification) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-ink">
        What is your highest qualification?
      </label>
      <p className="mb-3 text-sm text-ink-faint">
        If you do not hold a degree, relevant work experience can still count in
        your favour. Pick the closest option and we will weigh experience too.
      </p>
      <div className="grid gap-2">
        {QUALIFICATIONS.map((q) => {
          const selected = value === q.value;
          return (
            <button
              key={q.value}
              type="button"
              onClick={() => onChange(q.value)}
              className={`flex items-center justify-between rounded-lg border px-4 py-3 text-left text-sm transition ${
                selected
                  ? "border-brand-500 bg-brand-50 text-brand-700"
                  : "border-surface-sunken bg-surface-card text-ink-soft hover:border-brand-500"
              }`}
            >
              {q.label}
              <span
                className={`grid h-4 w-4 place-items-center rounded-full border ${
                  selected ? "border-brand-500" : "border-ink-faint"
                }`}
              >
                {selected && <span className="h-2 w-2 rounded-full bg-brand-500" />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
