import { STALE_AFTER_DAYS } from "@/lib/rules";

// Shows when the underlying rules data was last verified, and warns clearly if
// it is old. Honesty about staleness is more valuable than pretending the data
// is always current, so this is built to be hard to miss.
export function LastUpdatedBadge({
  verifiedAt,
  daysSince,
  sourceUrl,
}: {
  verifiedAt: string;
  daysSince: number;
  sourceUrl?: string | null;
}) {
  const stale = daysSince > STALE_AFTER_DAYS;
  const formatted = new Date(verifiedAt).toLocaleDateString("en-SG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-2">
      <div
        className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${
          stale
            ? "bg-band-borderline/15 text-band-borderline"
            : "bg-surface-sunken text-ink-soft"
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            stale ? "bg-band-borderline" : "bg-band-good"
          }`}
        />
        Rules data last verified {formatted}
        {sourceUrl && (
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-brand-600"
          >
            source
          </a>
        )}
      </div>

      {stale && (
        <p className="rounded-md bg-band-borderline/10 px-3 py-2 text-xs text-band-borderline">
          This information may be outdated, it was last checked {daysSince} days
          ago. Please verify directly with MOM before making any decisions.
        </p>
      )}
    </div>
  );
}
