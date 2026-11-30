# End-to-end audit coverage

Read this for a full product review. For a focused feature review, use only the relevant sections and declare exclusions.

## Candidate journey

Walk the real product from upload to downloaded revision:

1. **Entry and upload:** design-only positioning, supported file types, useful errors, job-text/URL input, privacy, readable parsing, and recovery from an invalid or empty file.
2. **Free result:** score obtainable before purchase; all eight dimensions visible; AI extraction distinguished from deterministic rubric scoring; evidence quotes traceable; current level distinguished from target role and job fit.
3. **Recommendations:** findings lead to actionable priorities rather than keyword stuffing; Critical/High/Polish each have stable numbering and done labels; AI and manual factual inputs remain distinct.
4. **Editing:** proposal alone does not change the live resume; explicit Apply changes it; switching recommendations or tiers preserves proposals and applied edits; undo restores the intended change without removing unrelated work.
5. **Verification:** unchanged input is reproducible; edited but unverified drafts are not presented as verified scores; rescore access and credit consumption match the source-of-truth terms.
6. **Payment:** sign-in, plan-specific loading, alternate plan disabled without misleading loading text, cancellation, failure, retry, confirmed success, remaining credits, expiry, and renewal. Do not make a real purchase without explicit authorization; use approved test facilities or mark that branch unverified.
7. **Workspace:** free master saving versus paid variants is clearly distinguished; a lower-tier pass cannot unlock multi-resume access; switching variants, saving, and returning cannot overwrite another resume or silently discard changes.
8. **Exports:** retain written and labelled hyperlinks; edited DOCX preserves uploaded formatting where supported; document any fallback; PDF is a clean text-first export, not necessarily an upload-layout replica. Check applied edits, unchanged text, selectable text, bullets, Unicode, and page breaks.
9. **Trust and exit:** data ownership, deletion, consent, truthful hiring claims, legal pages, and accessible next steps.

## Test matrix

Cover guest, signed-in without a pass, active entry pass, active Power Searcher pass, and expired/exhausted pass states. Use sanctioned test accounts; do not bypass entitlement checks or fabricate production payment records.

Use synthetic design resumes with junior, senior IC, and leadership evidence; include missing evidence and job mismatches. Include a DOCX with styled runs and labelled links and another with tables or columns, plus PDF input. Keep personal documents private.

At desktop 1280px and mobile 390px, exercise the default, customized, and undo/reset states. Capture and inspect screenshots at meaningful transitions. A screenshot alone is not proof that payment, saving, or exports work: read back saved results through the UI and inspect downloaded files.

For each branch record **verified**, **failed**, **blocked**, or **not tested**, with the observed evidence. Record the blocker rather than extrapolating from a guest or demo state.

## Specialist delegation

Follow the active skills rather than duplicating their implementation instructions:
- **interaction-craft-guard:** mental models, progressive disclosure, feedback, reversible controls, touch targets, and mobile checks.
- **pricing-pass-quota-guard:** plan constants, payment proof, credits, expiry, and access rules.
- **scoring-grounding-audit:** deterministic scoring, verbatim grounding, job-mode distinction, and factual rewrites.
- **resume-export-alignment-qa:** shared export geometry, text, pagination, and document inspection.

Read their current instructions and project constraints. If an older checklist conflicts with a later explicit product rule or the implementation's documented export mode, surface the conflict and resolve from authoritative current requirements; do not silently adopt the older checklist or change the product.