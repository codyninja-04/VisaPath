import type { AssessmentInput, RulesSnapshot } from "@/types";

// Resolve the qualifying salary minimum for a given sector, falling back to
// the general minimum when there is no sector-specific override.
export function resolveSectorMinimum(
  input: AssessmentInput,
  rules: RulesSnapshot
): number {
  return (
    rules.qualifying_salary_sector_overrides?.[input.sector] ??
    rules.qualifying_salary_min
  );
}

// Hard deterministic checks that run before any Claude call. The qualifying
// salary minimum is a fixed number set by MOM, not something that needs AI
// reasoning, so a salary below it is an automatic fail regardless of any other
// factor.
//
// Important: we never auto-fail on qualification type here. A diploma holder
// with strong relevant experience can still qualify, and that nuance belongs
// in Claude's reasoning layer, not in a blunt deterministic rule.
export function runHardChecks(
  input: AssessmentInput,
  rules: RulesSnapshot
): { passes: boolean; failedCriteria: string[] } {
  const failedCriteria: string[] = [];

  const sectorMin = resolveSectorMinimum(input, rules);

  if (input.monthly_salary_sgd < sectorMin) {
    failedCriteria.push(
      `A salary of $${input.monthly_salary_sgd.toLocaleString()} is below the qualifying minimum of $${sectorMin.toLocaleString()} per month for this sector. MOM treats the qualifying salary as a hard floor.`
    );
  }

  return { passes: failedCriteria.length === 0, failedCriteria };
}

// Salaries this low are almost always a typo (320 meant as 3,200). We surface
// a gentle inline warning rather than silently producing a confusing score.
const TYPO_THRESHOLD = 1000;

export function looksLikeSalaryTypo(salary: number): boolean {
  return salary > 0 && salary < TYPO_THRESHOLD;
}
