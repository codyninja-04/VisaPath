import type { RulesSnapshot } from "@/types";
import type { Database } from "@/lib/supabase/types";

type RulesRow = Database["public"]["Tables"]["rules_snapshot"]["Row"];

// How long before a rules snapshot is considered stale enough to warn users.
// S Pass criteria change periodically and there is no public API for them, so
// honesty about freshness matters more than pretending the data is current.
export const STALE_AFTER_DAYS = 60;

export function mapRulesRow(row: RulesRow): RulesSnapshot {
  return {
    id: row.id,
    qualifying_salary_min: row.qualifying_salary_min,
    qualifying_salary_sector_overrides:
      (row.qualifying_salary_sector_overrides as Record<string, number> | null) ??
      null,
    points_system_notes: row.points_system_notes,
    quota_notes: row.quota_notes,
    effective_from: row.effective_from,
    verified_at: row.verified_at,
    source_url: row.source_url,
    is_current: row.is_current,
  };
}

export function daysSinceVerified(verifiedAt: string): number {
  const verified = new Date(verifiedAt).getTime();
  const now = Date.now();
  return Math.floor((now - verified) / (1000 * 60 * 60 * 24));
}

export function isStale(verifiedAt: string): boolean {
  return daysSinceVerified(verifiedAt) > STALE_AFTER_DAYS;
}
