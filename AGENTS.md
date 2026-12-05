<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- All scores are computed deterministically in src/lib/scoring.ts (AI may only extract evidence, never assign final numbers) — PRD requires explainable, reproducible scoring.
- AI (src/lib/ai/extract.server.ts) only extracts evidence; src/lib/evidence.ts drops any quote not found verbatim in the resume — keeps scores grounded and reproducible.
- Personas live in public.user_roles (candidate | recruiter), set at signup via metadata trigger or once via choose_role RPC — roles never stored on profiles.
- App data is read/written from the browser client under RLS (src/lib/db.ts); only resume reading, AI rewrites and payments run server-side — keeps the AI key off the client.
- Job diagnostics and bullet checks use transparent client-safe heuristics in diagnostics.ts, quote their inputs, and never detect AI authorship or assert employer facts — avoids unsupported diagnostic claims.
- Bullet revisions compose only original text and user-supplied facts, and never mutate stored resumes automatically — preserves factual ownership and original evidence.
- Retired marketplace URLs redirect to the checker; DB records kept — no destructive schema change.
- AI rescoring in ResumeFixer re-reads the edited draft via readResumeGuest; scores stay deterministic and the stored resume is never overwritten — candidate exports the revision.
- Razorpay payments: server creates orders from PLANS and only confirmPaymentRow (razorpay.server.ts) marks payments completed by re-reading the order; webhook never trusts its body — the key secret stays in the gateway, so this read is the proof of payment.
- Paid entitlement uses the shared hasPaidAccess rule on verified payment rows in both browser and AI handlers, never session-storage flags; distinct plan IDs preserve prior purchase terms and allow prepaid expiry without schema changes.
- AI bullet rewrites (rewrite.functions.ts, free for all; paywall is on rescore + Word) must pass newFacts() in editor.ts before applying — AI may rephrase but never add facts.
- Manual recommendation drafts are user-supplied evidence, not AI output; ground AI drafts against captured generation inputs and current supplied facts so manual metrics are not blocked and AI cannot invent them.
- Career workspace saves owner-scoped resumes and bookmarks through browser RLS; only the open resume's text, candidate and scored text are updated in place; unrescored drafts have no verified score, and comparisons require identical level and job settings — prevents misleading progress and overwriting originals.
- Promotion audits reuse the deterministic eight-dimension weights and quote evidence; they never claim employer promotion readiness — resume evidence cannot establish a promotion decision.
- Weekly teardowns fetch fixed official public Ashby feeds and rotate current design-role selections weekly, quoting only posting text — avoids scraping LinkedIn or inventing employer criteria.
- Resume reminders are downloaded calendar events, not emails — opt-in, no email service.
- Resume preview and Word export share presentation-only blocks and A4 geometry; preserve source-line indices and raw evidence text so reflow cannot change scoring or editing targets.
- Clean PDF export uses shared resume blocks, embedded fonts and fixed A4 pagination with selectable text; it is a text-first ATS layout, not a replica of uploaded graphics.
- Guest editor state lives only inside the expiring guest report and a same-tab account-import handoff; use stable scan IDs for retry-safe imports and never autosave signed-in drafts or overwrite originals.
- Rewrite caching is per-editor and keyed on exact original text and facts; explicit regeneration bypasses it so evidence never leaks between users or different inputs.
- Resume insertion uses explicit source-line locations; undo snapshots include draft and applied-fix state, and per-fix reversals retain exact before/after text to preserve unrelated edits.

- ResumeWorkspace wraps every LiveEditor with a shared active-resume selector and keeps each variant’s draft/undo session only in React memory; "Save changes" updates only the active saved resume and new variants are inserts, so switching never overwrites a master or another variant.
- Priority-queue numbers are per tier (Critical/High/Polish) in fixed queue order and never renumber on apply/skip/undo; done rows say "<Tier> · done".
- The live preview shows only applied changes; unapplied proposals are parked per recommendation id in the editor session.
- Exports keep hyperlinks (resume-links.ts: written URLs + upload label→URL).
- Word export reuses upload typography (resume-style.ts); .docx text keeps list bullets.
- Editor list navigation uses an explicit exit callback within My resumes; save-and-return exits only after a successful in-place save — same-route links must not leave edit mode stuck or hide failed saves.
- My resumes groups the existing oldest master separately from variants, defaults to document preview, and discloses comparison and secondary actions on demand; focused editing keeps the editor mounted and uses one back control to preserve draft sessions.
- Benchmark: Current level → Target role, no manual weights; lenses (weights.ts) change dimension weights only, never evidence; level-weight score stays the baseline.
- Rubric 2 (RUBRIC_VERSION in scoring.ts, changelog in rubric.ts) is the only live rubric; Rubric 1 stays computable (rubric param) so saved resumes, which store evidence and are recalculated on display, show what the same evidence scored before — any future scoring change bumps the version, updates RUBRIC_CHANGELOG and shows the old value; never change scoring silently.
- FTI dimension scores use dimensionEvidenceScore (strongest competency sets the score, others add up to 15% of the headroom, so one perfect line reaches the same ceiling in every dimension); a resume line earns full credit once, half for a second competency and nothing for a third (reuseCredit) — keeps one bullet from inflating many dimensions.
- AI fluency is 5% at every level and only counts more when the pasted job names AI (jobAsksForAi → ai emphasis "high"); no AI evidence is an optional Polish queue item unless the job asks — AI is not a universal hiring gate.
- Impact (level 4) needs a measured outcome in the quote (hasMeasuredOutcome); lines inside a Skills/Tools list are capped at Claimed in evidence.ts (isSkillsListQuote) while isGrounded stays strict; years alone reach Staff, never Director.
- Gap dims (<45) → queue: Critical if no quote, High quoting shallow evidence — never label mentioned work missing; the AI dimension with no quote is Polish unless the job asks for AI.
- Benchmark controls preserve level/preset/emphasis math; queue navigation switches the report tab or saved-resume editor and focuses Critical actions without applying edits, so findings have a non-destructive next step.
- Word download patches edits into the uploaded .docx (docx-patch.ts); the rebuilt layout is only a fallback — uploaded formatting must survive.
- LEVEL_LADDER is display-only.
- Free/paid copy: only FEATURE_ROWS (features.ts) via FeatureTable; unbuilt items say Coming soon — pages stay consistent.
