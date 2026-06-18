# VisaPath

An S Pass eligibility predictor for foreign job seekers in Singapore. You enter your job offer details, salary, qualifications, and nationality, and the app cross-references current MOM rules to give you a clear pass-likelihood score and a realistic processing timeline. No more accepting an offer and hoping the visa works out.

Built with Next.js 14, TypeScript, Supabase, Claude API, and Tailwind CSS.

---

## The problem this solves

Foreign job seekers in Singapore have no clear way to know if a job offer will actually clear S Pass requirements before they accept it. MOM's official guidance is dense, scattered across multiple pages, and the qualifying salary and quota rules change periodically. People accept offers, resign from their current job, and only then discover the pass might not go through. VisaPath turns that opaque process into a clear, personal answer before any irreversible decision is made.

---

## An important note on accuracy and liability

This tool gives an informed estimate based on publicly available MOM criteria, not an official determination. MOM is the only authority that can actually approve or reject an S Pass application. Every page of this app needs to make that distinction clear. Never use language that implies certainty ("you will get approved"). Always frame results as a likelihood assessment based on the criteria as understood at the time, with a visible last-updated date for the underlying rules data and a clear disclaimer that final approval rests entirely with MOM.

---

## Tech stack

- **Framework:** Next.js 14 (App Router, TypeScript)
- **Styling:** Tailwind CSS
- **Database + Auth:** Supabase
- **AI assessment reasoning:** Claude API (claude-sonnet-4-6)
- **Deployment:** Vercel
- **Package manager:** npm

---

## Core logic

### Deterministic pre-checks (`lib/scoring.ts`)

Before involving Claude at all, run hard deterministic checks against the current rules snapshot. The qualifying salary minimum is a hard number set by MOM, not something that needs AI reasoning, a salary below the minimum is an automatic fail regardless of any other factor. If a hard check fails, do not bother calling Claude, just return a low likelihood result immediately with the specific reason. This saves an API call and gives a faster, more honest answer for clear-cut rejections.

The hard check never auto-fails someone purely on qualification type, that nuance belongs in Claude's reasoning layer, since experience can substitute for formal qualifications in ways that are hard to encode as a simple rule.

### Claude-based nuanced assessment (`lib/claude.ts`)

For cases that pass the hard salary check, use Claude to reason about the softer points-based and quota factors. Feed Claude the current rules snapshot text directly so its reasoning is grounded in the latest known criteria rather than its own training data. If Claude returns malformed JSON, never silently fail, store the raw response for debugging and let the client offer a clear retry.

### Rules snapshot maintenance (`lib/rules.ts`)

The qualifying salary and policy details change periodically, and this is the single most important data freshness problem in the whole app. For MVP the `rules_snapshot` table is maintained manually. Display the `verified_at` date prominently on every result page. If it is more than 60 days old, show a visible warning. Honesty about staleness is more valuable than pretending the data is always current.

### Anonymous assessment flow

Auth is optional. Most people run an assessment without an account since this is a one-time, high-stakes check. A `session_token` cookie lets anonymous users revisit their own result via a direct link without signing up.

---

## UI/UX design decisions

The assessment form feels like a guided conversation, not a government form. Multi-step, one topic per screen, with a progress indicator. This is an anxious moment, the design should reduce that anxiety, not add to it.

The result page leads with the score gauge, large and immediately visible, using a clear colour scale: red for low, amber for borderline, light green for good, deep green for strong. Below it, the criteria breakdown shows exactly which factors help and which hurt.

The disclaimer about this not being an official determination sits directly below the score gauge, clearly worded but not alarmist.

Improvement tips are specific and realistic. "A salary increase of $200/month would move you from borderline to good" is useful. "Try to improve your application" is not.

The guide page exists as a standalone resource even for people who do not run a full assessment. Keep the visual tone calm, clear, and trustworthy. Muted blues and greens, clean typography, no playful illustrations given the stakes.

---

## Features (priority order)

### Phase 1, MVP
1. Multi-step assessment form
2. Deterministic hard salary check against current rules snapshot
3. Claude-based nuanced scoring for cases that pass the hard check
4. Result page with score gauge, criteria breakdown, and disclaimer
5. Anonymous session support via cookie token
6. Plain language guide page on S Pass rules

### Phase 2, trust and depth
7. Magic link auth and assessment history for logged-in users
8. Sector-specific salary threshold overrides in the rules snapshot
9. Improvement tips with specific, actionable numbers
10. Shareable result link

### Phase 3, monetization
11. Freemium: free basic score, paid detailed report with appeal strategy notes
12. Email alert when the rules snapshot is updated
13. Partnership with immigration consultants for borderline cases

---

## Known edge cases handled

- The rules snapshot can go stale silently. The `LastUpdatedBadge` is built to be impossible to miss and warns past 60 days.
- Unusual qualification combinations (diploma plus strong experience) are left to Claude's reasoning, never auto-failed in the pre-check.
- Salary typos (320 vs 3,200) get a gentle inline warning rather than a confusing low score.
- Malformed Claude JSON never silently fails, the raw output is logged and the user gets a clear retry.
- Nationality is discussed only as a neutral quota mechanic, never implying anything about the person's worth.

---

## Code style and conventions

- All components functional with TypeScript, no `any` in app code
- Hard checks always run before any Claude API call
- All Supabase queries use the generated typed client from `lib/supabase/types.ts`
- Tailwind only, no custom CSS
- Component filenames PascalCase, everything else camelCase
- Every result page displays the rules snapshot's `verified_at` date
- Never phrase UI copy as a guarantee or official determination, always "estimate," "likelihood," or "informed assessment"

---

## What done looks like

Someone in another country gets a job offer from a Singapore company and is unsure whether to resign before the S Pass clears. They fill out the assessment in under three minutes, see a clear "good" likelihood band with one specific note about how their salary sits comfortably above the qualifying minimum for their sector, and a realistic 3 to 6 week processing estimate. They make an informed decision instead of a blind leap. That clarity, at exactly the moment someone needs it most, is the whole product.
