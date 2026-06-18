// Shared application types. The DB row shapes live in lib/supabase/types.ts.

export type Qualification =
  | "phd"
  | "masters"
  | "bachelors"
  | "diploma"
  | "a_levels"
  | "other";

export type CompanySize = "startup" | "sme" | "mnc" | "unknown";

export type LikelihoodBand = "low" | "borderline" | "good" | "strong";

export type CriterionStatus = "pass" | "borderline" | "fail";

export interface AssessmentInput {
  job_title: string;
  sector: string;
  monthly_salary_sgd: number;
  nationality: string;
  highest_qualification: Qualification;
  years_experience: number;
  company_size: CompanySize;
}

export interface RulesSnapshot {
  id: string;
  qualifying_salary_min: number;
  qualifying_salary_sector_overrides: Record<string, number> | null;
  points_system_notes: string | null;
  quota_notes: string | null;
  effective_from: string;
  verified_at: string;
  source_url: string | null;
  is_current: boolean;
}

export interface CriterionResult {
  criterion: string;
  status: CriterionStatus;
  note: string;
}

export interface ProcessingEstimate {
  min: number;
  max: number;
}

// The full breakdown stored in assessments.assessment_detail
export interface AssessmentDetail {
  likelihood_score: number;
  likelihood_band: LikelihoodBand;
  criteria_breakdown: CriterionResult[];
  improvement_tips: string[];
  estimated_processing_weeks: ProcessingEstimate;
  one_line_summary: string;
  // Set when the result came from a deterministic hard-check failure rather
  // than Claude's nuanced reasoning, so the UI can be honest about it.
  hard_check_failed?: boolean;
}

export interface AssessmentRecord {
  id: string;
  job_title: string;
  sector: string;
  monthly_salary_sgd: number;
  nationality: string;
  highest_qualification: Qualification;
  years_experience: number;
  company_size: CompanySize | null;
  likelihood_score: number;
  likelihood_band: LikelihoodBand;
  assessment_detail: AssessmentDetail;
  created_at: string;
  rules_snapshot_id: string;
}

export const SECTORS: { value: string; label: string }[] = [
  { value: "financial_services", label: "Financial services" },
  { value: "infocomm_technology", label: "Infocomm and technology" },
  { value: "professional_services", label: "Professional services" },
  { value: "manufacturing", label: "Manufacturing" },
  { value: "construction", label: "Construction" },
  { value: "wholesale_retail", label: "Wholesale and retail trade" },
  { value: "healthcare", label: "Healthcare and social services" },
  { value: "food_beverage", label: "Food and beverage" },
  { value: "logistics", label: "Logistics and transport" },
  { value: "other", label: "Other" },
];

export const QUALIFICATIONS: { value: Qualification; label: string }[] = [
  { value: "phd", label: "PhD or doctorate" },
  { value: "masters", label: "Master's degree" },
  { value: "bachelors", label: "Bachelor's degree" },
  { value: "diploma", label: "Diploma" },
  { value: "a_levels", label: "A levels or equivalent" },
  { value: "other", label: "Other or none of the above" },
];

export const COMPANY_SIZES: { value: CompanySize; label: string }[] = [
  { value: "startup", label: "Startup" },
  { value: "sme", label: "Small or medium enterprise" },
  { value: "mnc", label: "Multinational company" },
  { value: "unknown", label: "Not sure" },
];
