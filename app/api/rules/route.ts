import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { mapRulesRow, daysSinceVerified, isStale } from "@/lib/rules";

export const runtime = "nodejs";

// GET: the current MOM rules snapshot. Public, admin-managed elsewhere.
export async function GET() {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("rules_snapshot")
    .select("*")
    .eq("is_current", true)
    .order("verified_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json(
      { error: "No current rules snapshot is configured." },
      { status: 404 }
    );
  }

  const rules = mapRulesRow(data);

  return NextResponse.json({
    rules,
    meta: {
      days_since_verified: daysSinceVerified(rules.verified_at),
      is_stale: isStale(rules.verified_at),
    },
  });
}
