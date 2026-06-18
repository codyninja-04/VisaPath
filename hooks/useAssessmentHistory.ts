"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { AssessmentRecord } from "@/types";

// Client-side history for a signed-in user. RLS restricts the rows to the
// caller's own assessments. Anonymous history is rendered server-side from the
// session cookie instead, since the cookie is httpOnly and not readable here.
export function useAssessmentHistory() {
  const [data, setData] = useState<AssessmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setData([]);
      setLoading(false);
      return;
    }

    const { data: rows, error: err } = await supabase
      .from("assessments")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (err) {
      setError(err.message);
    } else {
      setData((rows ?? []) as unknown as AssessmentRecord[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, reload: load };
}
