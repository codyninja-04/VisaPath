import type { ProcessingEstimate } from "@/types";

export function TimelineEstimate({
  estimate,
}: {
  estimate: ProcessingEstimate;
}) {
  // A zero-week range comes from a hard salary fail, where there is nothing
  // meaningful to process, so we say so rather than showing "0 to 0 weeks".
  if (estimate.max <= 0) {
    return (
      <div className="rounded-lg border border-surface-sunken bg-surface-card p-4">
        <h2 className="text-sm font-semibold text-ink">Processing time</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Not applicable while the offer sits below the qualifying salary.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-surface-sunken bg-surface-card p-4">
      <h2 className="text-sm font-semibold text-ink">Realistic processing time</h2>
      <p className="mt-1 text-2xl font-semibold text-ink">
        {estimate.min} to {estimate.max} weeks
      </p>
      <p className="mt-1 text-xs text-ink-faint">
        A rough window once a complete application is submitted. Individual cases
        vary, and requests for more documents can extend this.
      </p>
    </div>
  );
}
