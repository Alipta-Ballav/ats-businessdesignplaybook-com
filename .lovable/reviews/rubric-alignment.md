# Homepage rubric alignment review

> **Update 5 Dec 2026:** the AI weights quoted below (15% senior/staff, 10% manager/director) were replaced in Rubric 2 (5% by default, higher when the job asks). See [rubric-calibration.md](./rubric-calibration.md) for the posting sample and what still needs validation.

**Date:** 4 December 2026. **Scope:** homepage sample, published eight-dimensional model, and focused comparison with three public design frameworks plus Intercom's hiring explanation. No checkout, paid match, export, or complete candidate journey was audited.

**Verdict: ready with limitations for homepage transparency; not validated as an industry-standard scoring model.**

## Implemented
- Display all eight sample dimensions from the same FTI_DIMENSIONS used by scoring; remove the four-item truncation and shortened names.
- Label the sample and quote as illustrative, not a verified real candidate result.
- Publish source links and distinguish framework competency coverage from proprietary category boundaries and weights.
- Preserve all evidence extraction, scoring, prices, quotas and account data.

## Sources
All accessed successfully on 4 December 2026. GitLab and UK Government page publication dates were not established. Intercom's articles are historical primary sources, not evidence of today's hiring prevalence.

1. [GitLab Product Designer](https://handbook.gitlab.com/job-description-library/product/product-designer/) — base requirements include “design craft through visual and interaction skills”, “Strategic thinking motivated by data, research, and business impact”, design systems, accessibility and AI capabilities/constraints.
2. [Intercom design job levels](https://www.intercom.com/blog/product-design-job-levels) — 13 July 2021; lists “leadership, commercial thinking, research, prototyping” among competencies.
3. [UK Government Interaction Designer](https://ddat-capability-framework.service.gov.uk/role/interaction-designer) — evidence-based design, designing for everyone, designing strategically, designing together, iterative design and leading design across role levels.
4. [Intercom hiring designers](https://www.intercom.com/blog/hiring-designers-at-intercom) — 3 March 2020; seeks evidence of influencing strategy, defining problems, understanding systems, collaborating, contribution and impact. Portfolio work and conversations remain separate from resume evidence.

## Eight-dimension mapping
| Product dimension | Source-backed coverage | Limitation |
| --- | --- | --- |
| Design Craft & Execution | GitLab visual/interaction craft, accessibility, delivery; Intercom prototyping | Resume text cannot establish actual craft or portfolio quality. |
| Research & Human Understanding | GitLab research/validation; Intercom research; UK qualitative and quantitative evidence | Not proof of research quality; absent numbers are not proof of weak work. |
| Product & Business Thinking | GitLab business impact/strategy; Intercom commercial thinking; UK organisational strategy | No source validates the product's percentages or numeric-outcome emphasis. |
| Systems & Complexity Thinking | GitLab design systems and complex products; Intercom “understand the system” | Design systems evidence does not necessarily cover all service or workflow complexity. |
| AI & Emerging Technology Fluency | GitLab explicitly requests understanding AI capabilities and constraints | Employer-specific evidence, not universal. Product weights AI at 15% for senior/staff and 10% for manager/director. These percentages are not externally validated. |
| Critical Thinking & Problem Solving | Intercom problem definition; GitLab strategic judgment; UK evidence-based hypotheses | Overlaps product thinking and research; category independence is unvalidated. |
| Collaboration & Design Leadership | All three frameworks include collaboration or leadership; scope rises by level | IC influence is not people-management experience; resume claims require context. |
| Learning Agility & Innovation | UK iteration/testing; GitLab iterative practice, mentorship and learning pathways | Indirect conceptual mapping, not endorsement of the precise category or weight. |

## Leading findings and next actions
1. **High; scoring trust:** no reviewed framework validates the exact model or 10–15% universal level-based AI weighting. Impact: candidates in non-AI roles may be disadvantaged. **Implemented:** disclose this explicitly; no silent score changes. **Validate next:** owner-approved rubric calibration with India-first hiring managers plus a separately labelled global job-post sample. Acceptance: documented per-role evidence for each proposed weight, explicit AI requirement versus optional skill, and regression cases before any scoring change. Medium effort, depends on employer evidence and owner permission. High confidence about lack of validation; effect on candidate outcomes remains unmeasured.
2. **Medium; homepage evidence trust:** sample quote previously claimed verbatim verification without a real candidate source. **Implemented:** illustrative labels. Acceptance: sample cannot be mistaken for a live or employer-verified result. High confidence.
3. **Medium; homepage completeness:** four of eight dimensions were deliberately truncated in display despite eight being present in scoring. **Implemented:** all eight rendered from the scoring definitions. Acceptance: desktop and mobile show eight complete dimension names without horizontal overflow. High confidence.

## Limits and skills
- **Verification:** 49 tests pass across scoring, evidence and editor test files. Homepage sample renders eight full names at 1280px and 390px; source disclosure opens and closes, links point to official HTTPS sources, and both changed sections fit their viewport. Screenshots inspected; no page runtime errors; latest preview build reports OK.
- **Separate observed defect, not changed:** the mobile page's overall scroll width is 512px at a 390px viewport, from the pre-existing pricing comparison table/hidden currency labels. The sample and source disclosure do not overflow. Pricing presentation is outside this request; this is not evidence of a rubric defect.
- This is a focused competency-source review, not a comprehensive current hiring-market study. No live India job-post sample, recruiter interviews, conversion analytics or employer validation was available in this review; no hiring-success claim follows.
- **design-ats-pm:** source refresh, competency mapping, trust assessment and scoped findings; hiring and journey references read.
- **scoring-grounding-audit:** read rubric definitions/weights and ran scoring, evidence and editor regression tests; no scoring logic changed. Did not run a real extraction or paid rescore.
- **interaction-craft-guard:** inspect default/expanded/collapsed source disclosure at 1280px and 390px; no custom evaluation controls changed.
- **pricing-pass-quota-guard / resume-export-alignment-qa:** skipped; pricing, access and exports are outside this request.