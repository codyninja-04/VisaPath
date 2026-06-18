import Link from "next/link";
import { createServiceClient } from "@/lib/supabase/server";
import { mapRulesRow, daysSinceVerified } from "@/lib/rules";
import { RulesSummary } from "@/components/guide/RulesSummary";
import { LastUpdatedBadge } from "@/components/ui/LastUpdatedBadge";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Understanding the S Pass, VisaPath guide",
  description:
    "A plain language explainer on how Singapore's S Pass eligibility works: the qualifying salary, the points system, and employer quotas.",
};

export default async function GuidePage() {
  const service = createServiceClient();
  const { data: rulesRow } = await service
    .from("rules_snapshot")
    .select("*")
    .eq("is_current", true)
    .order("verified_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const rules = rulesRow ? mapRulesRow(rulesRow) : null;

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="text-3xl font-semibold text-ink">
        Understanding the S Pass, in plain language
      </h1>
      <p className="mt-3 text-lg text-ink-soft">
        The official guidance is dense and scattered across several pages. Here is
        the short version of what actually decides whether an offer clears.
      </p>

      <div className="mt-8 space-y-10">
        <section className="space-y-4 text-ink-soft">
          <p>
            The S Pass is a work pass for mid-level skilled staff. Whether an offer
            qualifies comes down to a few things working together: the salary, your
            background, and the hiring company's own situation. No single factor
            tells the whole story, except one, the qualifying salary, which is a
            hard minimum you cannot go below.
          </p>
          <p>
            Everything else is weighed rather than pass-or-fail. A salary that
            comfortably clears the minimum, a recognised qualification, and solid
            relevant experience all push the odds in your favour. A salary that only
            just scrapes the floor tends to land borderline rather than strong.
          </p>
          <p>
            One thing worth saying plainly: not holding a degree does not
            automatically rule you out. Strong, relevant experience can carry real
            weight, which is exactly the kind of nuance a simple checklist misses.
          </p>
        </section>

        {rules ? (
          <section>
            <h2 className="mb-4 text-xl font-semibold text-ink">
              The current thresholds
            </h2>
            <RulesSummary rules={rules} />
            <div className="mt-5">
              <LastUpdatedBadge
                verifiedAt={rules.verified_at}
                daysSince={daysSinceVerified(rules.verified_at)}
                sourceUrl={rules.source_url}
              />
            </div>
          </section>
        ) : (
          <section className="rounded-xl border border-surface-sunken bg-surface-card p-6 text-ink-soft">
            The current thresholds are not configured yet. Please check back shortly.
          </section>
        )}

        <section className="rounded-xl border border-brand-100 bg-brand-50 p-6">
          <h2 className="text-lg font-semibold text-brand-700">
            Want this applied to your own offer?
          </h2>
          <p className="mt-2 text-sm text-brand-700">
            Run a quick assessment and we will map these criteria against your exact
            numbers, with a likelihood score and specific things you could change.
          </p>
          <Link
            href="/assess"
            className="mt-4 inline-block rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
          >
            Check my offer
          </Link>
        </section>

        <p className="text-sm text-ink-faint">
          This guide is an informed summary of publicly available criteria, not
          legal or immigration advice, and not an official determination. Only MOM
          can decide an actual application.
        </p>
      </div>
    </div>
  );
}
