# Phase 2 plan: custom scoring areas + job-description match (paid)

## Goal
Let designers who have a pass (a) adjust which scoring areas count and add their own, and (b) check their resume against a specific job post. The free first check stays exactly as it is.

## Step 0 — Lock paid checks on the server (do first)
A security scan found that the paid "Verify final score" can be called directly without a pass. Before we add more paid features:
- Rescoring checks the pass and the remaining scans on the server, and records usage there.
- The free first check stays free, with a sensible per-visitor limit so it can't be abused.

## Step 1 — Job-description match (Job Hunt Pass and Power Searcher Pass)
- Turn on "Match to a job" for pass holders. Free users keep seeing it with a clear "Part of Job Hunt Pass" label instead of "Coming soon".
- The result works like the normal check: score first, top 3 gaps, then fix → rescore → download.
- Each job match uses 1 verified scan from the pass.
- We show which requirements from the job post are covered, with a quote from the resume as proof. Missing ones are labelled "No evidence".

## Step 2 — Custom scoring areas (Power Searcher Pass only)
- **Hide:** turn off up to 3 of the 8 scoring areas. The others are reweighted so they still add up to 100.
- **Add:** up to 3 of your own areas (a name plus keywords or skills). Each one is scored only on quotes found in the resume.
- Saved per resume. The default 8-area score is always shown next to the custom one, so it's never hidden.
- The free and paid comparison table gets updated in the same change.

## Step 3 — Checks
- Tests for the server pass check, job-match scan usage and custom-area reweighting.
- Run the full journey in the browser as a free user, a Job Hunt Pass user and a Power Searcher user.

## Technical details
- readResume / readResumeGuest: check the pass (hasPaidAccess plus a server-side count of scans used) inside the handler. A guest's first scan gets a rate limit.
- Job match reuses the existing job-mode scoring (evaluate / ATS engines). Turn off the comingSoon flag in FEATURE_ROWS.
- Custom rubric: a new owner-scoped table `custom_rubrics` (resume id, hidden dimension ids, custom dimensions as JSON) under RLS. Scoring stays deterministic in scoring.ts, using a weights override plus custom dimensions that are matched against the extracted verbatim quotes (the AI never assigns numbers).
- Every step needs your permission before I start it.

## Open questions
- How many custom areas can be hidden or added (proposed: 3 each)?
- Should a job match use 1 scan from the pass, or be unlimited within the pass?
