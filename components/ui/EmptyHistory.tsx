import Link from "next/link";

export function EmptyHistory() {
  return (
    <div className="rounded-xl border border-dashed border-surface-sunken bg-surface-card px-6 py-14 text-center">
      <h2 className="text-lg font-semibold text-ink">No checks yet</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-ink-soft">
        Once you run an assessment, it will show up here so you can come back to it
        or compare a revised offer.
      </p>
      <Link
        href="/assess"
        className="mt-5 inline-block rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
      >
        Check an offer
      </Link>
    </div>
  );
}
