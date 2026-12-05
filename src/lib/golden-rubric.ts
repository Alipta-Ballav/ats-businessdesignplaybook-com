/**
 * Synthetic resumes with the extraction an AI would plausibly return, including deliberate flaws
 * (reused lines, a skills-list line rated too high, an invented quote). They pin Rubric behaviour in tests
 * and feed scripts/extraction-variance.ts, which re-reads the resume text with the real model.
 */
export type GoldenResume = {
  id: string;
  label: string;
  resume: string;
  years: number;
  role: string;
  raw: { id: string; proficiency: number; level: number; quote: string }[];
};

const j = (id: string, proficiency: number, level: number, quote: string) => ({
  id,
  proficiency,
  level,
  quote,
});

export const GOLDEN: GoldenResume[] = [
  {
    id: "junior",
    label: "Junior designer, 3 years, one measured result",
    years: 3,
    role: "Product Designer",
    resume: `Meera Nair
Product Designer · Pune · meera@example.com

EXPERIENCE
Product Designer, PayLoop, Jun 2023 - Present
- Redesigned the payment confirmation screen, cutting drop-off by 12%.
- Ran 6 usability tests with customers and shared findings with the team.
- Created components in Figma for the mobile app.
- Worked with engineers to ship the new onboarding flow.

Junior Designer, Studio Kite, Jul 2021 - May 2023
- Designed landing pages and marketing assets for 8 clients.

SKILLS
Figma, prototyping, user research, design systems, accessibility

EDUCATION
B.Des, Interaction Design`,
    raw: [
      j("functional", 3, 4, "Redesigned the payment confirmation screen, cutting drop-off by 12%"),
      j("outcomes", 3, 4, "Redesigned the payment confirmation screen, cutting drop-off by 12%"),
      j(
        "flexibility",
        3,
        3,
        "Ran 6 usability tests with customers and shared findings with the team",
      ),
      j("execution", 3, 3, "Worked with engineers to ship the new onboarding flow"),
      j("social", 2, 2, "Worked with engineers to ship the new onboarding flow"),
      j("systems", 2, 2, "Created components in Figma for the mobile app"),
      j("learning", 3, 2, "Figma, prototyping, user research, design systems, accessibility"),
    ],
  },
  {
    id: "senior-ic",
    label: "Senior IC, 7 years, strong measured evidence, no AI work",
    years: 7,
    role: "Senior Product Designer",
    resume: `Arjun Mehta
Senior Product Designer · Bengaluru · arjun@example.com · linkedin.com/in/arjun-mehta · arjun.design

EXPERIENCE
Senior Product Designer, Nova Health, Mar 2021 - Present
- Led the redesign of the appointment workflow after 18 clinician interviews, lifting booking completion 14%.
- Built a token-based design system adopted by 4 product teams, cutting UI defects 32%.
- Framed the scheduling problem around no-show cost and chose to drop two features, saving 3 sprints.
- Partnered with PM and engineering leads to reprioritise the roadmap on research insights.
- Mentored 2 designers through weekly critique.

Product Designer, BrightPay, Jun 2018 - Feb 2021
- Defined checkout flows for a fintech mobile app, reducing support tickets 40%.
- Tested ideas with weekly experiments and shared lessons in a team guild.

SKILLS
Figma, prototyping, usability testing, design systems, accessibility, workshops`,
    raw: [
      j(
        "functional",
        5,
        4,
        "Led the redesign of the appointment workflow after 18 clinician interviews, lifting booking completion 14%",
      ),
      j("flexibility", 4, 4, "after 18 clinician interviews, lifting booking completion 14%"),
      j(
        "systems",
        5,
        4,
        "Built a token-based design system adopted by 4 product teams, cutting UI defects 32%",
      ),
      j(
        "outcomes",
        4,
        4,
        "Built a token-based design system adopted by 4 product teams, cutting UI defects 32%",
      ),
      j(
        "execution",
        4,
        4,
        "Defined checkout flows for a fintech mobile app, reducing support tickets 40%",
      ),
      j(
        "problem",
        4,
        4,
        "Framed the scheduling problem around no-show cost and chose to drop two features, saving 3 sprints",
      ),
      j(
        "social",
        4,
        3,
        "Partnered with PM and engineering leads to reprioritise the roadmap on research insights",
      ),
      j("growth", 3, 3, "Mentored 2 designers through weekly critique"),
      j(
        "learning",
        3,
        3,
        "Tested ideas with weekly experiments and shared lessons in a team guild",
      ),
    ],
  },
  {
    id: "leader",
    label: "Design manager, 11 years, leadership evidence",
    years: 11,
    role: "Design Manager",
    resume: `Priya Shah
Design Manager · Mumbai

EXPERIENCE
Design Manager, Orbit Commerce, Jan 2020 - Present
- Hired and mentored 6 designers and set up weekly critique that halved rework.
- Aligned product, engineering and data leads on a shared roadmap for the checkout platform.
- Set the design strategy for 3 product lines with the CPO, tied to a 20% revenue goal.
- Introduced a design-system governance model adopted across 5 squads.
- Prioritised scope with leadership using customer evidence from quarterly research.

Senior Designer, Orbit Commerce, 2015 - 2019
- Designed seller dashboards used by 40,000 merchants.

SKILLS
Leadership, strategy, Figma, facilitation, roadmapping`,
    raw: [
      j(
        "growth",
        5,
        4,
        "Hired and mentored 6 designers and set up weekly critique that halved rework",
      ),
      j(
        "social",
        4,
        3,
        "Aligned product, engineering and data leads on a shared roadmap for the checkout platform",
      ),
      j(
        "strategic",
        5,
        4,
        "Set the design strategy for 3 product lines with the CPO, tied to a 20% revenue goal",
      ),
      j("systems", 4, 4, "Introduced a design-system governance model adopted across 5 squads"),
      j(
        "decision",
        4,
        3,
        "Prioritised scope with leadership using customer evidence from quarterly research",
      ),
      j(
        "flexibility",
        3,
        3,
        "Prioritised scope with leadership using customer evidence from quarterly research",
      ),
      j("execution", 4, 4, "Designed seller dashboards used by 40,000 merchants"),
      j("learning", 4, 3, "Leadership, strategy, Figma, facilitation, roadmapping"),
    ],
  },
  {
    id: "thin",
    label: "Thin resume: skills list, one vague bullet, one invented quote",
    years: 2,
    role: "Designer",
    resume: `Rahul Verma
Designer

SKILLS
Figma, Sketch, Adobe XD, wireframing, prototyping, user research, design thinking

EXPERIENCE
Designer, Pixel Works, 2022 - Present
- Responsible for designing screens for client projects.`,
    raw: [
      j("functional", 4, 2, "Figma, Sketch, Adobe XD, wireframing, prototyping"),
      j("flexibility", 3, 2, "user research, design thinking"),
      j("execution", 2, 2, "Responsible for designing screens for client projects"),
      j("growth", 5, 4, "Led a team of 10 designers and doubled revenue"),
    ],
  },
];
