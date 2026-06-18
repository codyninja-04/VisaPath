import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { mapRulesRow, daysSinceVerified } from "@/lib/rules";
import { SESSION_COOKIE } from "@/lib/session";
import { ScoreGauge } from "@/components/result/ScoreGauge";
import { DisclaimerBanner } from "@/components/result/DisclaimerBanner";
import { CriteriaBreakdown } from "@/components/result/CriteriaBreakdown";
import { TimelineEstimate } from "@/components/result/TimelineEstimate";
import { ImprovementTips } from "@/components/result/ImprovementTips";
import { LastUpdatedBadge } from "@/components/ui/LastUpdatedBadge";
import type { AssessmentDetail } from "@/types";

export const dynamic = "force-dynamic";

export default async function ResultPage({
  params,
}: {
  params: { assessmentId: string };
}) {
  const service = createServiceClient();
  const supabase = createClient();

  const { data: row } = await service
    .from("assessments")
    .select("*")
    .eq("id", params.assessmentId)
    .maybeSingle();

  if (!row) notFound();

  // Verify ownership ourselves rather than relying on the broad RLS read
  // policy, so one anonymous result is not readable by every visitor.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const sessionToken = cookies().get(SESSION_COOKIE)?.value ?? null;

  const ownedByUser = row.user_id && user && row.user_id === user.id;
  const ownedBySession =
    row.session_token && sessionToken && row.session_token === sessionToken;

  if (!ownedByUser && !ownedBySession) {
    notFound();
  }

  const detail = row.assessment_detail as unknown as AssessmentDetail;

  const { data: rulesRow } = await service
    .from("rules_snapshot")
    .select("*")
    .eq("id", row.rules_snapshot_id)
    .maybeSingle();
  const rules = rulesRow ? mapRulesRow(rulesRow) : null;

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-ink-faint">
          {row.job_title} · ${row.monthly_salary_sgd.toLocaleString()}/month
        </p>
        <Link href="/assess" className="text-sm text-brand-600 hover:underline">
          Check another offer
        </Link>
      </div>

      <section className="rounded-xl border border-surface-sunken bg-surface-card p-6 md:p-8">
        <ScoreGauge
          score={detail.likelihood_score}
          band={detail.likelihood_band}
          summary={detail.one_line_summary}
        />
        <div className="mt-6">
          <DisclaimerBanner />
        </div>
      </section>

      <div className="mt-6 grid gap-6">
        <CriteriaBreakdown items={detail.criteria_breakdown} />
        <TimelineEstimate estimate={detail.estimated_processing_weeks} />
        <ImprovementTips tips={detail.improvement_tips} />
      </div>

      {rules && (
        <div className="mt-8 border-t border-surface-sunken pt-5">
          <LastUpdatedBadge
            verifiedAt={rules.verified_at}
            daysSince={daysSinceVerified(rules.verified_at)}
            sourceUrl={rules.source_url}
          />
        </div>
      )}

      <p className="mt-6 text-xs text-ink-faint">
        Reference: {params.assessmentId}
      </p>
    </div>
  );
}
