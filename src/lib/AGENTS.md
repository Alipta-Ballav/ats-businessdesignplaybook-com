- Original-upload previews and Word downloads use the same patched bytes; clean ATS text/PDF layouts remain explicitly separate because browser rendering cannot guarantee Word-identical pagination.
- Cache original uploads for 24 hours per tab and exact source text; never cache edited drafts or patch another resume's file.
- Career conversations are owner-scoped, one per exact resume; reopening loads messages without inference, and AI drafts require grounding plus explicit editor Apply before changing the resume.
- Agent prompts send the selected recommendation and at most eight recent messages; verified scoring and existing payment entitlements are unchanged.
- USD labels are indicative display estimates only; use current INR prices and disclose exchange-rate and bank-fee variation.- Display currency: saved toggle > edge cf-ipcountry > browser time zone; SSR renders INR. Display only — Razorpay orders stay INR so pricing rules never fork by country.
- Resume font picker (resume-font.ts) is presentation-only: preview + rebuilt Word layout; patched uploads and the NotoSans PDF keep their own fonts.

- Verified rescoring goes through verifyRescore, which checks the pass allowance (entitlement.server.ts) and records pass_scans on the server; free checks are capped per hashed IP per day (rate-limit.server.ts) — paid features must not rely on browser gates.
- Job-description matches are a separate per-pass allowance (pass_scans.kind = job_match), checked and recorded in readResume; readResumeGuest refuses job descriptions — matches can't be unlocked from the browser.
- Pass counts on every screen come from usePassAllowance/usePassStatus (pro.ts), which reload on PRO_EVENT, focus and sign-in; anything that uses a rescore or job match calls notifyProChanged — keeps header, editor, check and pass page counts identical after refresh.
