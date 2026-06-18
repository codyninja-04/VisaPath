import Anthropic from "@anthropic-ai/sdk";
import type {
  AssessmentInput,
  AssessmentDetail,
  LikelihoodBand,
  RulesSnapshot,
} from "@/types";

// Constructed lazily so a missing key never throws at import or build time,
// only when an assessment is actually run.
let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!client) client = new Anthropic();
  return client;
}

const VALID_BANDS: LikelihoodBand[] = ["low", "borderline", "good", "strong"];

// Raised when Claude returns something we cannot turn into a real assessment.
// Carries the raw text so the route handler can log it for debugging rather
// than silently failing on a result this consequential.
export class AssessmentParseError extends Error {
  raw: string;
  constructor(message: string, raw: string) {
    super(message);
    this.name = "AssessmentParseError";
    this.raw = raw;
  }
}

function buildPrompt(input: AssessmentInput, rules: RulesSnapshot): string {
  return `You are helping someone understand their likelihood of S Pass approval in Singapore.
You are not making an official determination, MOM is the only authority that can do that.
Base your reasoning ONLY on the criteria provided below, do not use any other assumed knowledge
about S Pass rules since policy details may have changed.

Current criteria (verified as of ${rules.verified_at}):
- Qualifying salary minimum: $${rules.qualifying_salary_min}/month
- Sector-specific notes: ${
    rules.qualifying_salary_sector_overrides
      ? JSON.stringify(rules.qualifying_salary_sector_overrides)
      : "none"
  }
- Points system notes: ${rules.points_system_notes}
- Quota notes: ${rules.quota_notes}

Applicant details:
- Job title: ${input.job_title}
- Sector: ${input.sector}
- Monthly salary: $${input.monthly_salary_sgd}
- Nationality: ${input.nationality}
- Highest qualification: ${input.highest_qualification}
- Years of experience: ${input.years_experience}
- Company size: ${input.company_size}

Guidance for your reasoning:
- A diploma or non-degree applicant with strong relevant experience can still qualify. Weigh experience as a possible substitute for formal qualifications rather than failing them on qualification type alone.
- Keep any reference to nationality strictly factual and tied to quota mechanics as a system feature. Never imply anything about the person's individual worth based on where they are from.
- Improvement tips must be specific and actionable with numbers where possible, for example "a salary increase of $200/month would move this from borderline to good", not vague encouragement.

Respond ONLY with valid JSON. No markdown, no preamble.

{
  "likelihood_score": <integer 0-100>,
  "likelihood_band": "<low|borderline|good|strong>",
  "criteria_breakdown": [
    { "criterion": "<name>", "status": "<pass|borderline|fail>", "note": "<one sentence>" }
  ],
  "improvement_tips": ["<tip>", "<tip>"],
  "estimated_processing_weeks": { "min": <integer>, "max": <integer> },
  "one_line_summary": "<plain language summary of where they stand>"
}`;
}

function coerceBand(value: unknown, score: number): LikelihoodBand {
  if (typeof value === "string" && VALID_BANDS.includes(value as LikelihoodBand)) {
    return value as LikelihoodBand;
  }
  // Fall back to deriving the band from the score so a slightly off response
  // still produces something coherent.
  if (score < 35) return "low";
  if (score < 60) return "borderline";
  if (score < 80) return "good";
  return "strong";
}

function normalize(parsed: any, raw: string): AssessmentDetail {
  if (typeof parsed !== "object" || parsed === null) {
    throw new AssessmentParseError("Response was not a JSON object", raw);
  }

  const score = Number(parsed.likelihood_score);
  if (!Number.isFinite(score)) {
    throw new AssessmentParseError("Missing or invalid likelihood_score", raw);
  }
  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));

  const breakdown = Array.isArray(parsed.criteria_breakdown)
    ? parsed.criteria_breakdown
        .filter((c: any) => c && typeof c.criterion === "string")
        .map((c: any) => ({
          criterion: String(c.criterion),
          status: ["pass", "borderline", "fail"].includes(c.status)
            ? c.status
            : "borderline",
          note: String(c.note ?? ""),
        }))
    : [];

  const tips = Array.isArray(parsed.improvement_tips)
    ? parsed.improvement_tips.map((t: any) => String(t)).filter(Boolean)
    : [];

  const weeks = parsed.estimated_processing_weeks ?? {};
  const min = Number(weeks.min);
  const max = Number(weeks.max);

  return {
    likelihood_score: clampedScore,
    likelihood_band: coerceBand(parsed.likelihood_band, clampedScore),
    criteria_breakdown: breakdown,
    improvement_tips: tips,
    estimated_processing_weeks: {
      min: Number.isFinite(min) ? Math.max(0, Math.round(min)) : 3,
      max: Number.isFinite(max) ? Math.max(0, Math.round(max)) : 8,
    },
    one_line_summary:
      typeof parsed.one_line_summary === "string"
        ? parsed.one_line_summary
        : "Assessment completed based on the current published criteria.",
  };
}

export async function assessEligibility(
  input: AssessmentInput,
  rules: RulesSnapshot
): Promise<AssessmentDetail> {
  const response = await getClient().messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1500,
    messages: [{ role: "user", content: buildPrompt(input, rules) }],
  });

  const text =
    response.content[0]?.type === "text" ? response.content[0].text : "";

  const cleaned = text.replace(/```json|```/g, "").trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new AssessmentParseError("Claude returned malformed JSON", text);
  }

  return normalize(parsed, text);
}
