# Rubric calibration review (Rubric 2)

**Date:** 5 December 2026. **Scope:** does the eight-dimension rubric and its weights match what current public design job postings ask for? **Verdict: coverage supported; weights not validated, and the sample disagrees with several weights.** No weight was changed by this review. India-first validation could not be done: the India sample is too small and no hiring managers were interviewed.

## Method
- Pulled every listed posting from 42 official public ATS feeds (Ashby, Greenhouse, Lever; 7,706 postings, accessed 5 Dec 2026), kept design-role titles, removed one non-design title: **166 design postings, 30 employers**.
- Tagged each posting by seniority (from the title) and by dimension (keyword patterns), and read the AI wording by hand for a sample. Per-dimension rates use only the text from the "requirements / qualifications / you have" section onward (137 postings had one; 107 after excluding AI-native employers).
- Limits of the method: keyword matching is approximate; seniority is read from the title, so "Principal Product Designer, Design Systems Lead" was tagged manager/lead; the feeds I could reach skew to US and UK technology employers.

## Sample (illustrative rows; full tagged data is in the session files)
| Employer · role | Level | Location | Posted | Source |
|---|---|---|---|---|
| Headway · Senior / Staff Product Designer | Staff | New York | 2026-08-14 | https://jobs.ashbyhq.com/headway/7f9e8fad-4584-4a93-ae65-6feff6584447 |
| OpenLoop Health · Senior Product Designer, Design Systems | Senior | US remote | 2026-10-15 | https://jobs.ashbyhq.com/openloophealth/16f731dc-4bfe-41db-a016-3ac6f3a9d496 |
| Ramp · Principal Product Designer, Design Systems Lead | Principal | New York | 2026-09-30 | https://jobs.ashbyhq.com/ramp/baa94095-c976-46d0-8d18-25a951950714 |
| Linear · Senior / Staff Product Designer | Staff | North America | 2026-04-23 | https://jobs.ashbyhq.com/linear/a264869e-f058-487c-ab7f-9b77dffa427c |
| Instacart · Senior Product Designer II | Senior | Canada | 2026-11-16 | https://instacart.careers/job/?gh_jid=8394157 |
| Intercom · Senior Product Designer | Senior | London | 2026-04-28 | https://job-boards.greenhouse.io/intercom/jobs/7861866 |
| Stripe · Product Design Manager, Treasury | Manager | US | 2026-11-11 | https://stripe.com/jobs/search?gh_jid=8260290 |
| Okta · Senior Product Designer | Senior | Bengaluru | 2026-11-18 | https://www.okta.com/company/careers/opportunity/8022979?gh_jid=8022979 |
| CRED · product design | Mid | Bengaluru | 2026-11-06 | https://jobs.lever.co/cred/70783f5e-1264-4149-b165-bd3b72854da8 |

Posting dates are the feed's published or updated field, not verified by the employer. Postings change; re-run before relying on this.

## Observed (directly from postings)
Short quotes from the requirements text:
- Headway: "You're fluent with AI prototyping tools and treat them as core to how you work".
- Ramp: "You're deeply curious about AI and already using it to change how you work".
- Instacart: "daily hands-on AI use with a clear view of its strengths and limits".
- Intercom: "Designs for multiple surfaces — desktop, mobile, chat interfaces, AI first and emerging experiences".
- Okta (Bengaluru): "Champion the thoughtful, secure use of AI throughout the design process".

## Patterns in this sample (not market prevalence)
Share of postings that name each dimension's themes in their requirements. Columns: all, excluding AI-native employers (n = 107), senior and staff excluding AI-native (n = 49), India-located (n = 7).

| Dimension | All | Excl. AI-native | Senior+Staff | India | Rubric 2 weight (Senior / Staff) |
|---|---|---|---|---|---|
| Design Craft & Execution | 83% | 82% | 92% | 71% | 30 / 15 |
| Research & Human Understanding | 44% | 48% | 51% | 29% | 15 / 10 |
| Product & Business Thinking | 31% | 36% | 49% | 14% | 15 / 20 |
| Systems & Complexity Thinking | 84% | 83% | 88% | 57% | 10 / 25 |
| AI & Emerging Tech Fluency | 72% | 76% | 88% | 57% | 5 / 5 |
| Critical Thinking & Problem Solving | 54% | 54% | 69% | 14% | 10 / 10 |
| Collaboration & Design Leadership | 84% | 87% | 88% | 86% | 5 / 10 |
| Learning Agility & Innovation | 58% | 65% | 61% | 57% | 10 / 5 |

- **Coverage holds.** Six of the eight dimensions appear in more than half of senior and staff requirements (craft, systems, AI, collaboration, critical thinking, learning). Research (51%) is borderline and product (49%) is just under half. Nothing in the rubric is absent from postings.
- **AI wording is mostly about working with AI tools.** Of 81 non-AI-native postings naming AI, 58 use tool or workflow wording (prototyping, daily use) and 41 use product wording (designing AI experiences); 32 use both. The AI dimension's skills list is weighted toward designing AI products, so it only partly matches how postings ask.
- **Weights that look out of line with this sample:** AI (5%) and Senior collaboration/leadership (5%) are low against 88% prevalence; Product & Business (15–25%) and Research (15% at Senior) are higher than their 36–51% prevalence. Mention frequency is not importance, so these are prompts for validation, not corrections.
- **A listed posting can still name AI without needing it:** 26 non-AI-native postings with a requirements section name no AI at all (for example Stripe product design roles, Airbnb, Linear), so AI is not a universal gate in this sample either.

## Not established
- India: 10 postings (7 with a requirements section) from Okta, Razorpay, CRED, Meesho and Paytm; only about three are product design roles. Too few to describe India-first hiring.
- Whether weights predict anything a hiring manager does. Postings state wishes, not decisions.
- Prevalence across the market: only employers with reachable public feeds were sampled.

## Decision for Rubric 2
Keep weights as shipped. The one structural response already in place: when the pasted job names AI, AI fluency counts about 10% and its absence becomes a Critical queue item. Revisit the AI default only after the validation below; the change is one row in `LEVEL_WEIGHTS` (`src/lib/scoring.ts`) plus the changelog.

## Validation still required (owner approval and participants needed)
1. **Hiring-manager calibration (India first).** 8–12 design hiring managers at Indian product companies and design-led startups, mixed seniority. For each dimension: "Would a missing X change your decision to screen this resume?" (yes / sometimes / no) and a forced allocation of 100 points across the eight dimensions for a Senior and a Staff screen. Ask separately whether "uses AI tools" and "designs AI products" matter. Record role, company type and screening context.
2. **India job-post sample.** At least 30 postings from at least 10 Indian employers across levels, collected from the employer's own careers page, tagged by two people with a written tag guide (target agreement of at least 80%).
3. **Blind resume check.** Show 3 managers each of the four golden resumes (`src/lib/golden-rubric.ts`) without scores; compare their ranking with Rubric 2's ranking.
4. **Extraction stability.** Run `scripts/extraction-variance.ts` with the AI key; publish the measured spread before calling extraction stable.

## Gate to change any weight
- At least 8 managers' allocations collected, with the median per-dimension allocation shown next to the current weight.
- A dimension changes only if the median differs from the current weight by 5 points or more and the posting sample agrees in direction.
- Golden-resume tests updated deliberately, a new rubric version number and changelog entry, and old scores shown as before.
- Success metric to track after any change: share of users who rescore and keep the recommendation (not a hiring-success claim).

## Primary sources on parsing (located, not fully verified)
- Greenhouse support, "resume parsing": per third-party summaries it lists columns, tables, headers, footers, text-box contact details and images as causes of failed parses and a 2.5 MB parsing limit. The Greenhouse page itself was not retrieved here.
- Lever help, "Understanding Resume Parsing" (https://help.lever.co/s/article/Understanding-Resume-Parsing): extracts name, organisation and contact details into the candidate profile. The page is script-rendered and its text was not retrieved here.
- No claim in the product depends on these; they only back the existing readability checks. There is no universal ATS score or employer cutoff.

## Skills
design-ats-pm workflow (sources, mapping, limits), scoring-grounding-audit (no scoring change here; goldens and tests added in Phase 2). pricing and export skills not applicable.
