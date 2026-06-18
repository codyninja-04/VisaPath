// Hand-maintained to mirror supabase/migrations/001_initial_schema.sql.
// In a live project, regenerate with:
//   npx supabase gen types typescript --project-id YOUR_PROJECT_ID > lib/supabase/types.ts

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      rules_snapshot: {
        Row: {
          id: string;
          qualifying_salary_min: number;
          qualifying_salary_sector_overrides: Json | null;
          points_system_notes: string | null;
          quota_notes: string | null;
          effective_from: string;
          verified_at: string;
          source_url: string | null;
          is_current: boolean;
        };
        Insert: {
          id?: string;
          qualifying_salary_min: number;
          qualifying_salary_sector_overrides?: Json | null;
          points_system_notes?: string | null;
          quota_notes?: string | null;
          effective_from: string;
          verified_at?: string;
          source_url?: string | null;
          is_current?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["rules_snapshot"]["Insert"]>;
        Relationships: [];
      };
      assessments: {
        Row: {
          id: string;
          user_id: string | null;
          session_token: string | null;
          job_title: string;
          sector: string;
          monthly_salary_sgd: number;
          nationality: string;
          highest_qualification: string;
          years_experience: number;
          company_size: string | null;
          rules_snapshot_id: string;
          likelihood_score: number;
          likelihood_band: string;
          assessment_detail: Json;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          session_token?: string | null;
          job_title: string;
          sector: string;
          monthly_salary_sgd: number;
          nationality: string;
          highest_qualification: string;
          years_experience?: number;
          company_size?: string | null;
          rules_snapshot_id: string;
          likelihood_score: number;
          likelihood_band: string;
          assessment_detail: Json;
          created_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["assessments"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
