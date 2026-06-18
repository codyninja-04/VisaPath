create extension if not exists "pgcrypto";

-- Rules snapshot: the current MOM criteria, manually updated when policy changes
create table rules_snapshot (
  id                      uuid primary key default gen_random_uuid(),
  qualifying_salary_min   integer not null,        -- in SGD, current minimum
  qualifying_salary_sector_overrides jsonb,         -- e.g. finance sector requires higher minimum
  points_system_notes     text,
  quota_notes             text,
  effective_from          date not null,
  verified_at             timestamptz not null default now(),
  source_url              text,
  is_current              boolean not null default true
);

-- Assessments: one per eligibility check run
create table assessments (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid references auth.users(id) on delete cascade,
  session_token       text,                          -- for anonymous users
  job_title           text not null,
  sector              text not null,
  monthly_salary_sgd  integer not null,
  nationality         text not null,
  highest_qualification text not null
                      check (highest_qualification in (
                        'phd', 'masters', 'bachelors', 'diploma', 'a_levels', 'other'
                      )),
  years_experience    integer not null default 0,
  company_size        text check (company_size in ('startup', 'sme', 'mnc', 'unknown')),
  rules_snapshot_id    uuid not null references rules_snapshot(id),
  likelihood_score     integer not null,             -- 0-100
  likelihood_band      text not null
                       check (likelihood_band in ('low', 'borderline', 'good', 'strong')),
  assessment_detail    jsonb not null,                -- full breakdown from Claude
  created_at           timestamptz default now()
);

create index assessments_session_token_idx on assessments (session_token);
create index assessments_user_id_idx on assessments (user_id);

-- RLS
alter table rules_snapshot enable row level security;
alter table assessments    enable row level security;

create policy "public read current rules"
  on rules_snapshot for select using (is_current = true);

create policy "users read own assessments"
  on assessments for select
  using (auth.uid() = user_id or user_id is null);

create policy "anyone can create assessment"
  on assessments for insert with check (true);

-- Seed the first rules snapshot. Update these numbers against MOM's actual
-- published criteria before going live, this is the foundation every
-- assessment is built on.
insert into rules_snapshot (
  qualifying_salary_min,
  qualifying_salary_sector_overrides,
  points_system_notes,
  quota_notes,
  effective_from,
  source_url
) values (
  3150,
  '{"financial_services": 3650}'::jsonb,
  'S Pass candidates are scored on a points system that weighs qualifying salary against age, plus the diversity and local workforce makeup of the hiring firm. Higher salaries relative to the sector benchmark, recognised qualifications, and relevant experience all add points. A salary that only just clears the minimum tends to score borderline rather than strong.',
  'Employers face a Dependency Ratio Ceiling that caps the share of S Pass and Work Permit holders, which is tighter in services than in other sectors. A monthly levy also applies per S Pass holder. Quota pressure means a firm already near its ceiling may be unable to add another pass even for a strong candidate.',
  '2025-09-01',
  'https://www.mom.gov.sg/passes-and-permits/s-pass/eligibility'
);
