import Link from "next/link";
import { cookies } from "next/headers";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { SESSION_COOKIE } from "@/lib/session";
import { EmptyHistory } from "@/components/ui/EmptyHistory";
import { SECTORS, type LikelihoodBand } from "@/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "My checks, VisaPath" };

const BAND_PILL: Record<LikelihoodBand, { label: string; cls: string }> = {
  low: { label: "Low", cls: "bg-band-low/10 text-band-low" },
  borderline: { label: "Borderline", cls: "bg-band-borderline/10 text-band-borderline" },
  good: { label: "Good", cls: "bg-band-good/15 text-band-strong" },
  strong: { label: "Strong", cls: "bg-band-strong/15 text-band-strong" },
};

function sectorLabel(value: string): string {
  return SECTORS.find((s) => s.value === value)?.label ?? value;
}

export default async function HistoryPage() {
  const service = createServiceClient();
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const sessionToken = cookies().get(SESSION_COOKIE)?.value ?? null;

  let rows: any[] = [];
  if (user) {
    const { data } = await service
      .from("assessments")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    rows = data ?? [];
  } else if (sessionToken) {
    const { data } = await service
      .from("assessments")
      .select("*")
      .eq("session_token", sessionToken)
      .order("created_at", { ascending: false });
    rows = data ?? [];
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">My checks</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {user
              ? "Assessments saved to your account."
              : "Assessments from this device. Sign in to keep them across devices."}
          </p>
        </div>
        <Link
          href="/assess"
          className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
        >
          New check
        </Link>
      </div>

      {rows.length === 0 ? (
        <EmptyHistory />
      ) : (
        <ul className="space-y-3">
          {rows.map((row) => {
            const band = BAND_PILL[row.likelihood_band as LikelihoodBand];
            return (
              <li key={row.id}>
                <Link
                  href={`/assess/result/${row.id}`}
                  className="flex items-center justify-between rounded-lg border border-surface-sunken bg-surface-card px-4 py-3.5 hover:border-brand-500"
                >
                  <div>
                    <p className="font-medium text-ink">{row.job_title}</p>
                    <p className="text-sm text-ink-faint">
                      {sectorLabel(row.sector)} · $
                      {row.monthly_salary_sgd.toLocaleString()}/month
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${band.cls}`}
                    >
                      {band.label} · {row.likelihood_score}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {!user && (
        <p className="mt-6 text-center text-sm text-ink-faint">
          <Link href="/login" className="text-brand-600 hover:underline">
            Sign in
          </Link>{" "}
          to keep your checks even if you clear your browser.
        </p>
      )}
    </div>
  );
}
