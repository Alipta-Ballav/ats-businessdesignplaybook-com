# Anxious-designer journey, clear free vs paid, and phase-2 roadmap

## 1. Persona

**Priya, Senior Product Designer (5–8 yrs), actively job hunting**
- Applying to 10–30 roles; recently rejected without feedback; suspects "the ATS ate my resume".
- Has a carefully designed Figma/Word CV and is afraid a tool will break it.
- Wants an answer in under 2 minutes: "Is my resume okay? What do I fix first?"
- Price-sensitive, distrusts bait-and-switch paywalls.

**Secondary: Arjun, Design Manager / Head of Design** — needs leadership evidence (hiring, strategy, org impact) recognized, not just tools and craft.

## 2. Pain points in typical ATS checkers

| Pain | What they feel | Our answer |
|---|---|---|
| Generic keyword scores built for engineers/sales | "This doesn't understand design" | 8 design-specific dimensions |
| Black-box number | "Why 62? What do I do?" | Every score quotes your own resume |
| Paywall hits after upload | "I was tricked" | Full first check + recommendations free, stated up front |
| AI rewrites invent metrics | "I can't say this in an interview" | Rewrites can't add facts you didn't give |
| Formatting destroyed on download | "My CV looks broken" | Edits patched into your original Word file |
| Too much information | "I'm more anxious than before" | One score, top 3 fixes, then details on demand |

## 3. Target journey (5 steps, one goal each)

```text
1 Upload  →  2 See score  →  3 Fix top gaps  →  4 Rescore  →  5 Download
  free        free           free             paid          paid (Word)
  <30s        1 number +     apply one at     "did it        same format
              top 3 gaps     a time, live     improve?"      as uploaded
```

- **Step 1 Upload:** one drop zone, reassurance line: "Free. Your formatting is never changed until you choose to download."
- **Step 2 Score:** lead with overall score, a one-line verdict, and the 3 biggest gaps. The 8-dimension breakdown sits below, expandable. Single primary button: "Fix my top gaps".
- **Step 3 Fix:** existing studio (recommendations, interviewer, live CV). A visible progress line: "2 of 3 critical fixed".
- **Step 4 Rescore:** button says exactly what it costs: "Verify new score — included in pass". Shows before → after.
- **Step 5 Download:** Word (original formatting) paid; copy text / clean PDF behaviour stated clearly.
- The "Readability check" (current "ATS & parsing") moves into Step 2 as a small pass/warn badge, with details expandable — not a separate step.
- A persistent step indicator at the top of the check page shows where the user is.

## 4. Clear "What you get" — free vs paid

One shared feature table used on the homepage, pass page and payment modal (single source, so they never disagree):

| Feature | Free | Job Hunt Pass | Power Searcher Pass |
|---|---|---|---|
| First resume check + 8-dimension score | ✓ | ✓ | ✓ |
| All recommendations + evidence | ✓ | ✓ | ✓ |
| AI bullet rewrites & career interviewer | ✓ | ✓ | ✓ |
| Verified rescoring | — | 5 in 30 days | 20 in 60 days |
| Word download (original formatting) | — | ✓ | ✓ |
| Multiple saved role variants | — | — | ✓ |
| Job-description match (phase 2) | — | — | planned, paid |
| Custom rubric (phase 2) | — | — | planned, paid |

Prices come from the existing plan catalog; nothing about pricing or limits changes. Every locked action shows a lock icon and the line "Part of Job Hunt Pass" before it is clicked, never only after.

## 5. Phase 2 (not built now — needs your go-ahead later)
- **Custom rubric:** add your own dimension, suppress defaults; paid; default 8 stay the free baseline and the scoring stays deterministic.
- **Job-description match:** same flow as the normal check, behind the pass. Note: a job-description input exists on the check page today; in this phase I'd only label it "Coming soon / Pass" — confirm whether you want it hidden from free users now or left as is until phase 2.

## 6. Build order (I'll ask before each)
1. Shared free/paid feature table + lock labels on paid actions.
2. Check page: step indicator, score-first summary with top 3 gaps, readability folded into step 2.
3. Rescore before → after card and download clarity.
4. Phase 2 items only after your approval.

## Technical details
- Feature table: one data module beside the plan catalog, rendered by homepage, pass page and paywall modal.
- Journey restructure is presentation-only in the check route and report tabs; scoring, queue numbering, editor session and payment logic untouched. Keep the editor mounted across steps (existing draft-retention rule).
- Save persona, pain points and "always ask before proceeding" as project memory.
