# Check page cleanup, counting fix and honest claims

## What I found
- **Counting:** the free-check count is stored only in this browser, and the pass counts load after the page appears. On refresh the page starts at "0 left / not paid" and corrects itself a moment later, and different parts of the page (header, check page, editor) load their own count at different times. So the numbers can disagree or flash wrong after a refresh.
- **"8 ATS engines":** we do not run Workday, Greenhouse, Taleo etc. They are 8 scoring profiles we made up to imitate strict vs. modern systems. The homepage says "8 engines simulated separately… before you apply", which overstates it.
- **New check:** a small grey button on the right of the header. Starting a new check only clears the screen; the old result stays in memory until replaced.

## Step 1 — Fix counting (first, because it affects money and trust)
1. Reproduce: refresh with no pass, with ₹99, with ₹299, and after a rescore; note every place a count is shown.
2. One shared count source for the whole app (header, check page, editor, Account), loaded once, refreshed after payment, after a rescore and after a job match.
3. While loading, show "…" instead of 0 or a paywall, so a refresh never flashes a wrong number.
4. Free check limit uses the server's record, not only this browser.
5. Tests for: refresh keeps the same number; 5 rescores on ₹99, 20 on ₹299; 2 / 5 job matches; stacked passes.

## Step 2 — New check replaces the old one, shown prominently
- "New check" becomes a clear primary button at the top of the result and in the header.
- Starting a new check replaces the old check everywhere (stored result, draft edits, rescored score) after a short confirm: "This replaces your current check. Unsaved edits will be lost."
- Signed-in users: saved resumes in My resumes are never deleted.

## Step 3 — Remove the sub-tabs and tighten the header
- Remove "1 · Your score / 2 · Fix, rescore & download" tabs. One page, top to bottom: score summary → fix workspace. The step bar already tells the user where they are.
- Header becomes one compact row: name · step bar (Upload ✓ — Score — Fix — Rescore 🔒 — Download 🔒) · New check. Shorter step labels, "Pass" shown as a small lock instead of text.
- Same layout on the signed-in report page.

## Step 4 — Tighten the 8-dimension breakdown
- Each dimension on one line: name, score bar, status (Strong / Needs depth / No evidence), one quote.
- Tips, expectations and the method explanation open only when the row is clicked.
- Scoring math, weights and evidence rules do not change.

## Step 5 — Honest ATS wording
- Remove "8 ATS engines" claims from the homepage, plan lists and report tabs.
- Keep the readability check (real: headings, dates, links, plain-text view).
- In job match, the comparison is relabelled "Strict vs. modern system estimate — not the real Workday/Greenhouse software", or removed entirely (your call when we reach this step).

## Order and permission
I'll ask before starting each step, as agreed.

## Technical details
- Counting: replace separate `usePro` / `passAllowance` / `scansUsed` calls in check.tsx, LiveEditor, header and Account with one refreshable pass-state hook (tri-state loading), reloaded on PRO_EVENT, confirmed payment and recorded usage. Free-check gating reads the server rate-limit/scan record for signed-in users; localStorage only as guest hint.
- New check: clearGuestScan + clear guest editor + verified state; route key on createdAt.
- Tabs: drop ReportTabs from check.tsx and candidate.scans.$scanId.tsx; keep the editor mounted so drafts aren't lost; update queue navigation that targeted the "fix" tab (scroll to editor instead).
- ATS copy: index.tsx feature/compare rows, FEATURE_ROWS, scans route tab label, check.tsx summary.
