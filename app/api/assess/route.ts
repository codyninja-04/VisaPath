import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { mapRulesRow } from "@/lib/rules";
import { runHardChecks, resolveSectorMinimum } from "@/lib/scoring";
import { assessEligibility, AssessmentParseError } from "@/lib/claude";
import { SESSION_COOKIE, SESSION_COOKIE_OPTIONS, newSessionToken } from "@/lib/session";
import type {
  AssessmentInput,
  AssessmentDetail,
  Qualification,
  CompanySize,
} from "@/types";
import type { Database, Json } from "@/lib/supabase/types";

type AssessmentInsert =
  Database["public"]["Tables"]["assessments"]["Insert"];

export const runtime = "nodejs";

const QUALIFICATIONS: Qualification[] = [
  "phd",
  "masters",
  "bachelors",
  "diploma",
  "a_levels",
  "other",
];
const COMPANY_SIZES: CompanySize[] = ["startup", "sme", "mnc", "unknown"];

function parseInput(body: any): { input?: AssessmentInput; error?: string } {
  if (!body || typeof body !== "object") return { error: "Missing request body" };

  const job_title = String(body.job_title ?? "").trim();
  const sector = String(body.sector ?? "").trim();
  const nationality = String(body.nationality ?? "").trim();
  const salary = Number(body.monthly_salary_sgd);
  const years = Number(body.years_experience ?? 0);
  const qualification = body.highest_qualification as Qualification;
  const companySize = (body.company_size ?? "unknown") as CompanySize;

  if (!job_title) return { error: "Job title is required" };
  if (!sector) return { error: "Sector is required" };
  if (!nationality) return { error: "Nationality is required" };
  if (!Number.isFinite(salary) || salary <= 0)
    return { error: "A valid monthly salary is required" };
  if (!QUALIFICATIONS.includes(qualification))
    return { error: "A valid qualification is required" };

  return {
    input: {
      job_title,
      sector,
      nationality,
      monthly_salary_sgd: Math.round(salary),
      years_experience: Number.isFinite(years) ? Math.max(0, Math.round(years)) : 0,
      highest_qualification: qualification,
      company_size: COMPANY_SIZES.includes(companySize) ? companySize : "unknown",
    },
  };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { input, error } = parseInput(body);
  if (error || !input) {
    return NextResponse.json({ error: error ?? "Invalid input" }, { status: 400 });
  }

  const supabase = createClient();
  const service = createServiceClient();

  // Pull the current rules snapshot. Every assessment is anchored to a specific
  // snapshot so we can always show what criteria it was judged against.
  const { data: rulesRow, error: rulesError } = await supabase
    .from("rules_snapshot")
    .select("*")
    .eq("is_current", true)
    .order("verified_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (rulesError || !rulesRow) {
    return NextResponse.json(
      { error: "Current MOM rules are not configured yet. Please try again later." },
      { status: 503 }
    );
  }

  const rules = mapRulesRow(rulesRow);

  // Resolve who this assessment belongs to.
  const cookieStore = cookies();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let sessionToken = cookieStore.get(SESSION_COOKIE)?.value ?? null;
  let setCookie = false;
  if (!user && !sessionToken) {
    sessionToken = newSessionToken();
    setCookie = true;
  }

  // Hard deterministic check first. A salary below the qualifying minimum is an
  // automatic fail, so we skip the Claude call entirely and answer immediately.
  const hard = runHardChecks(input, rules);

  let detail: AssessmentDetail;

  if (!hard.passes) {
    const sectorMin = resolveSectorMinimum(input, rules);
    const shortfall = sectorMin - input.monthly_salary_sgd;
    detail = {
      likelihood_score: 8,
      likelihood_band: "low",
      hard_check_failed: true,
      criteria_breakdown: [
        {
          criterion: "Qualifying salary",
          status: "fail",
          note: hard.failedCriteria[0],
        },
      ],
      improvement_tips: [
        `Raising the monthly salary by $${shortfall.toLocaleString()} would bring the offer to the $${sectorMin.toLocaleString()} qualifying minimum for this sector, the single change that would matter most here.`,
      ],
      estimated_processing_weeks: { min: 0, max: 0 },
      one_line_summary:
        "Based on the qualifying salary alone, this offer falls below MOM's minimum for the sector, so an S Pass is unlikely without a higher salary.",
    };
  } else {
    try {
      detail = await assessEligibility(input, rules);
    } catch (err) {
      if (err instanceof AssessmentParseError) {
        // Never silently fail on a result this consequential. Log the raw text
        // for debugging and let the client offer a clear retry.
        console.error("Assessment parse error. Raw model output:\n", err.raw);
        return NextResponse.json(
          {
            error:
              "We could not generate a reliable assessment just now. Please try again.",
            retryable: true,
          },
          { status: 502 }
        );
      }
      console.error("Assessment failed:", err);
      return NextResponse.json(
        {
          error: "Something went wrong running the assessment. Please try again.",
          retryable: true,
        },
        { status: 500 }
      );
    }
  }

  // Persist with the service client so the insert is not blocked by RLS while
  // still recording the right owner (user or anonymous session).
  const payload: AssessmentInsert = {
    user_id: user?.id ?? null,
    session_token: user ? null : sessionToken,
    job_title: input.job_title,
    sector: input.sector,
    monthly_salary_sgd: input.monthly_salary_sgd,
    nationality: input.nationality,
    highest_qualification: input.highest_qualification,
    years_experience: input.years_experience,
    company_size: input.company_size,
    rules_snapshot_id: rules.id,
    likelihood_score: detail.likelihood_score,
    likelihood_band: detail.likelihood_band,
    assessment_detail: detail as unknown as Json,
  };

  const { data: inserted, error: insertError } = await service
    .from("assessments")
    .insert(payload)
    .select("id")
    .single();

  if (insertError || !inserted) {
    console.error("Failed to save assessment:", insertError);
    return NextResponse.json(
      { error: "We ran the assessment but could not save it. Please try again." },
      { status: 500 }
    );
  }

  const response = NextResponse.json({ id: inserted.id });
  if (setCookie && sessionToken) {
    response.cookies.set(SESSION_COOKIE, sessionToken, SESSION_COOKIE_OPTIONS);
  }
  return response;
}
