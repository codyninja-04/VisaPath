# VisaPath

An S Pass eligibility predictor for foreign job seekers in Singapore. Enter your job offer details, salary, qualifications, and nationality, and VisaPath cross-references current MOM criteria to give you a clear pass-likelihood score and a realistic processing timeline, before you accept an offer and resign hoping the visa works out.

Built with Next.js 14, TypeScript, Supabase, Claude API, and Tailwind CSS.

## A note on accuracy

This tool gives an informed estimate based on publicly available MOM criteria. It is not an official determination. Only the Ministry of Manpower can approve or reject an S Pass application. Results are always framed as a likelihood, with a visible date showing when the underlying rules were last verified.

## Tech stack

- Next.js 14 (App Router, TypeScript)
- Tailwind CSS
- Supabase (Postgres, Auth, RLS)
- Claude API (`claude-sonnet-4-6`) for the nuanced reasoning layer
- Vercel for deployment

## How the assessment works

1. **Hard checks first** (`lib/scoring.ts`). The qualifying salary minimum is a fixed number set by MOM, so a salary below it is an automatic low result. We answer immediately and skip the AI call. We never auto-fail on qualification type, since experience can substitute for a degree.
2. **Nuanced reasoning** (`lib/claude.ts`). For offers that clear the salary floor, Claude reasons about the softer points and quota factors, grounded only in the current rules snapshot text rather than its own training data.
3. **Honest staleness** (`lib/rules.ts`). Every result shows when the rules were last verified, and warns clearly if that date is more than 60 days old.

## Getting started

```bash
npm install
cp .env.local.example .env.local
# Fill in Supabase and Anthropic credentials
```

Run the migration in `supabase/migrations/001_initial_schema.sql` in the Supabase SQL editor. It also seeds an initial `rules_snapshot` row, verify those numbers against MOM's actual published criteria before going live.

Optionally regenerate the typed DB client:

```bash
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > lib/supabase/types.ts
```

Then:

```bash
npm run dev
```

The app runs on http://localhost:3000.

## Environment variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ANTHROPIC_API_KEY=
NEXT_PUBLIC_APP_URL=
```

## Keeping the rules current

The single most important data freshness problem in the app. When MOM updates the qualifying salary or policy details, mark the old snapshot as not current and insert a new row:

```sql
update rules_snapshot set is_current = false where is_current = true;

insert into rules_snapshot (
  qualifying_salary_min, points_system_notes, quota_notes, effective_from, source_url
) values (
  3150, 'Updated points criteria', 'Quota notes', '2026-01-01', 'https://www.mom.gov.sg/...'
);
```

See `CLAUDE.md` for the full project brief and design decisions.
