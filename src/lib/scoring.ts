export type Dimension = "JR" | "FR" | "HP";
export type EvidenceLevel = 1 | 2 | 3 | 4 | 5;
export const EVIDENCE_LABELS: Record<EvidenceLevel, string> = {
  1: "Claimed",
  2: "Applied",
  3: "Demonstrated",
  4: "Impact",
  5: "Transfer",
};
export const COMPETENCIES: { id: string; name: string; dim: Dimension }[] = [
  { id: "functional", name: "Design craft & interaction quality", dim: "JR" },
  { id: "domain", name: "Product domain knowledge", dim: "JR" },
  { id: "execution", name: "End-to-end delivery & shipping", dim: "JR" },
  { id: "relevance", name: "Relevant design experience", dim: "JR" },
  { id: "outcomes", name: "Business & user impact (metrics)", dim: "JR" },
  { id: "ai", name: "AI-augmented design fluency", dim: "FR" },
  { id: "systems", name: "Design systems & scale", dim: "FR" },
  { id: "learning", name: "Learning agility", dim: "FR" },
  { id: "flexibility", name: "Research rigor & discovery", dim: "FR" },
  { id: "problem", name: "Problem framing", dim: "FR" },
  { id: "creative", name: "Creative vision", dim: "HP" },
  { id: "strategic", name: "Design strategy & product vision", dim: "HP" },
  { id: "social", name: "Cross-functional influence", dim: "HP" },
  { id: "decision", name: "Decision making & prioritisation", dim: "HP" },
  { id: "growth", name: "Team leadership & mentorship", dim: "HP" },
];
export const DIM_NAMES: Record<Dimension, string> = {
  JR: "Job Readiness",
  FR: "Future Readiness",
  HP: "Human Potential",
};

export type Requirement = { name: string; essential: boolean };
export type Job = {
  id: string;
  title: string;
  func: string;
  seniority: string;
  description: string;
  flexibility: number;
  preset: string;
  mandatory: Requirement[];
  preferred: string[];
  weights: Record<Dimension, number>;
  createdAt: string;
};
export type CompEvidence = {
  proficiency: number;
  level: EvidenceLevel;
  transferable?: boolean;
  quote: string;
  source: string;
};
export type Candidate = {
  id: string;
  jobId: string;
  name: string;
  role: string;
  years: number;
  domain: string;
  mandatory: Record<string, "met" | "transferable" | "missing">;
  competencies: Record<string, CompEvidence>;
  override?: { status: string; rationale: string; at: string };
};

export const EVIDENCE_FACTOR: Record<EvidenceLevel, number> = {
  1: 0.5,
  2: 0.7,
  3: 0.85,
  4: 1,
  5: 1,
};

/** Rubric 2 shipped 5 Dec 2026. Version 1 stays computable so recalculated scores can show their earlier value. */
export type RubricVersion = 1 | 2;
export const RUBRIC_VERSION: RubricVersion = 2;

const NUMBER_WORD = "(?:one|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)";
/** Outcome-style measures: a bare number such as a year, version or team size is not an outcome. */
const MEASURED_OUTCOME: RegExp[] = [
  /\d[\d,.]*\s?%/,
  new RegExp(`\\b${NUMBER_WORD}(?:[- ]\\w+)?\\s+per ?cent\\b`, "i"),
  /\b\d+(?:\.\d+)?\s?[x×](?!\w)|\b(?:halved|doubled|tripled|quadrupled)\b/i,
  /[₹$€£]\s?\d|\b(?:inr|usd|eur|gbp|rs\.?)\s?\d|\d[\d,.]*\s?(?:lakhs?|crores?|cr|million|billion|mn|bn|k)\b/i,
  /\d[\d,.]*\+?\s+(?:\w+\s+)?(?:users|customers|clients|downloads|sessions|accounts|merchants|patients|subscribers|visitors)\b/i,
  /\b(?:adopted|used|rolled out|scaled)\s+(?:by|across|to)\s+\d+\s+(?:\w+\s+)?(?:teams|squads|products|markets|countries|regions)\b/i,
  /\bfrom\s+\d[\d,.]*\s*(?:\w+\s+)?to\s+\d/i,
  /\d+\s*(?:days?|weeks?|hours?|months?)\s+(?:faster|sooner|earlier|quicker)\b/i,
  /\b(?:cut|reduc\w+|lower\w*|shorten\w*|sav(?:e|ed|ing)|decreas\w+|increas\w+|lift\w*|boost\w*)\b[^.;]{0,60}?\d[\d,.]*\s?(?:days?|weeks?|hours?|minutes?|mins?|months?|seconds?|sprints?|points?|pts|steps?|clicks?|tickets?|defects?|bugs?)\b/i,
];
export const hasMeasuredOutcome = (quote: string) => MEASURED_OUTCOME.some((r) => r.test(quote));

/**
 * Impact credit needs a measured outcome in the grounded quote itself. AI classifies the evidence;
 * this deterministic guard prevents an unmeasured activity from receiving full Impact weight.
 */
export function validatedEvidenceLevel(
  level: EvidenceLevel,
  quote: string,
  rubric: RubricVersion = RUBRIC_VERSION,
): EvidenceLevel {
  if (level !== 4) return level;
  const measured =
    rubric === 1 ? /\d|\bhalved\b|\bdoubled\b|\btripled\b/i.test(quote) : hasMeasuredOutcome(quote);
  return measured ? level : 3;
}
export const MIN_COVERAGE = 0.6;

export function matchMode(flex: number) {
  if (flex <= 20) return "Exact Match";
  if (flex <= 40) return "Conservative Match";
  if (flex <= 60) return "Balanced Match";
  if (flex <= 80) return "Transferable Skills";
  return "Potential-led Match";
}
/** How much credit transferable (non-direct) evidence earns: 30% at strict, 100% at fully flexible. */
export const transferCredit = (flex: number) =>
  0.3 + 0.7 * (Math.max(0, Math.min(100, flex)) / 100);

export function competencyScore(
  e: CompEvidence | undefined,
  flex: number,
  rubric: RubricVersion = RUBRIC_VERSION,
): number | null {
  if (!e) return null;
  let s =
    (e.proficiency / 5) * 100 * EVIDENCE_FACTOR[validatedEvidenceLevel(e.level, e.quote, rubric)];
  if (e.transferable) s *= transferCredit(flex);
  return Math.round(s);
}

export function dimensionScore(
  c: Candidate,
  dim: Dimension,
  flex: number,
  rubric: RubricVersion = RUBRIC_VERSION,
) {
  const comps = COMPETENCIES.filter((x) => x.dim === dim);
  const scored = comps
    .map((x) => competencyScore(c.competencies[x.id], flex, rubric))
    .filter((v): v is number => v !== null);
  const coverage = scored.length / comps.length;
  const score =
    coverage >= MIN_COVERAGE ? Math.round(scored.reduce((a, b) => a + b, 0) / scored.length) : null;
  return { score, coverage };
}

export function mandatoryStatus(job: Job, c: Candidate) {
  return job.mandatory.map((r) => {
    const v = c.mandatory[r.name] ?? "missing";
    // Flexibility never overrides essential requirements (certifications, legal, safety).
    const accepted = v === "met" || (v === "transferable" && !r.essential && job.flexibility > 60);
    return { ...r, value: v, accepted };
  });
}

export function evaluate(job: Job, c: Candidate, rubric: RubricVersion = RUBRIC_VERSION) {
  const f = job.flexibility;
  const JR = dimensionScore(c, "JR", f, rubric),
    FR = dimensionScore(c, "FR", f, rubric),
    HP = dimensionScore(c, "HP", f, rubric);
  const w = job.weights;
  const total = w.JR + w.FR + w.HP || 1;
  const composite =
    JR.score !== null && FR.score !== null && HP.score !== null
      ? Math.round((JR.score * w.JR + FR.score * w.FR + HP.score * w.HP) / total)
      : null;
  const coverage = Math.round(((JR.coverage + FR.coverage + HP.coverage) / 3) * 100);
  const mand = mandatoryStatus(job, c);
  const mandatoryOk = mand.every((m) => m.accepted);
  let status: string;
  if (!mandatoryOk) status = "Significant gaps identified";
  else if (composite === null) status = "Requires further assessment";
  else if ((JR.score ?? 0) >= 70) status = "Strong alignment";
  else if ((FR.score ?? 0) >= 65) status = "Promising transferable fit";
  else status = "Requires further assessment";
  return {
    JR,
    FR,
    HP,
    composite,
    coverage,
    mand,
    mandatoryOk,
    status: c.override?.status ?? status,
    systemStatus: status,
  };
}

export const PRESETS: Record<string, { flexibility: number; weights: Record<Dimension, number> }> =
  {
    "Exact Match": { flexibility: 10, weights: { JR: 60, FR: 25, HP: 15 } },
    "Balanced Match": { flexibility: 50, weights: { JR: 30, FR: 40, HP: 30 } },
    "Potential-led Hiring": { flexibility: 85, weights: { JR: 20, FR: 35, HP: 45 } },
    "Future-ready Talent": { flexibility: 70, weights: { JR: 20, FR: 55, HP: 25 } },
  };

/** Design-career seniority archetypes: how each level is typically screened. */
export const DESIGN_LEVELS: Record<
  string,
  { flexibility: number; weights: Record<Dimension, number>; focus: string }
> = {
  "Senior Product Designer": {
    flexibility: 40,
    weights: { JR: 50, FR: 30, HP: 20 },
    focus: "Deep craft and end-to-end delivery",
  },
  "Staff / Principal Designer": {
    flexibility: 50,
    weights: { JR: 35, FR: 40, HP: 25 },
    focus: "Design systems leverage and org-wide impact",
  },
  "Design Manager / Lead": {
    flexibility: 55,
    weights: { JR: 30, FR: 25, HP: 45 },
    focus: "Team mentorship, delivery and design ops",
  },
  "Head / Director of Design": {
    flexibility: 65,
    weights: { JR: 20, FR: 30, HP: 50 },
    focus: "Org strategy and executive partnership",
  },
};

/** Who is reading the resume: each lens is a fixed, published screening policy. */
export const SCREEN_LENSES: Record<
  string,
  { flexibility: number; weights: Record<Dimension, number>; who: string }
> = {
  "Recruiter screen": {
    flexibility: 15,
    weights: { JR: 60, FR: 25, HP: 15 },
    who: "Strict must-haves and exact experience",
  },
  "Hiring manager": {
    flexibility: 50,
    weights: { JR: 40, FR: 35, HP: 25 },
    who: "Craft, delivery and relevant impact",
  },
  "VP / Head of Design": {
    flexibility: 75,
    weights: { JR: 20, FR: 35, HP: 45 },
    who: "Strategy, leadership and outcomes",
  },
};

/** Fixed illustrative screening policies only. Legacy keys are retained for deterministic compatibility; they are not vendor models, published vendor rules or integrations. */
export const ATS_SYSTEMS: Record<
  string,
  {
    flexibility: number;
    weights: Record<Dimension, number>;
    style: "legacy" | "semantic";
    how: string;
  }
> = {
  Workday: {
    flexibility: 10,
    weights: { JR: 65, FR: 20, HP: 15 },
    style: "legacy",
    how: "High exact-term weighting and strict formatting penalties",
  },
  Greenhouse: {
    flexibility: 45,
    weights: { JR: 45, FR: 30, HP: 25 },
    style: "semantic",
    how: "Balances role terms, evidence and outcomes",
  },
  Ashby: {
    flexibility: 55,
    weights: { JR: 40, FR: 35, HP: 25 },
    style: "semantic",
    how: "More credit for transferable evidence and outcomes",
  },
  Taleo: {
    flexibility: 5,
    weights: { JR: 70, FR: 18, HP: 12 },
    style: "legacy",
    how: "Highest exact-term weighting and strictest formatting penalties",
  },
  iCIMS: {
    flexibility: 15,
    weights: { JR: 60, FR: 22, HP: 18 },
    style: "legacy",
    how: "Structured role requirements with limited contextual credit",
  },
  SuccessFactors: {
    flexibility: 15,
    weights: { JR: 60, FR: 22, HP: 18 },
    style: "legacy",
    how: "Literal role requirements and standard structure",
  },
  Lever: {
    flexibility: 40,
    weights: { JR: 45, FR: 30, HP: 25 },
    style: "semantic",
    how: "Moderate credit for context and related evidence",
  },
  BambooHR: {
    flexibility: 50,
    weights: { JR: 40, FR: 35, HP: 25 },
    style: "semantic",
    how: "Balances exact terms with broader evidence",
  },
};

/** Deterministic formatting checks; legacy parsers are hurt by all of them, semantic ones only by "high". */
const MONTH = "(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?";
/** Dates ATS parsers count reliably: "Mar 2022", "03/2022", "2021 – Present". */
const DATE_STD = new RegExp(`\\b(${MONTH}\\s+\\d{4}|\\d{1,2}\\/\\d{4}|\\d{4}\\s*[–—-]\\s*(\\d{4}|present|current|now))\\b`, "i");
/** Season or apostrophe-year dates many parsers drop. */
const DATE_LOOSE = /\b(spring|summer|fall|autumn|winter)\s+(\d{4}|'\d{2})\b|\b[a-z]{3,9}\s+'\d{2}\b/gi;
/** Creative headings that parsers often fail to map to a section. */
const ODD_HEADINGS = /^(my )?(journey|story|adventures|where i'?ve been|what i'?ve done|career path|playground|toolbox|superpowers|things i'?ve built)$/i;

export function formatRisks(
  resume: string,
): { issue: string; fix: string; severity: "high" | "medium" }[] {
  const t = resume ?? "";
  const out: { issue: string; fix: string; severity: "high" | "medium" }[] = [];
  if (t.trim().length < 400)
    out.push({
      issue: "Very little text could be read",
      fix: "Your file may be an image or scanned PDF. Export a text-based PDF or Word file.",
      severity: "high",
    });
  if (!/\b(experience|employment|work history)\b/i.test(t))
    out.push({
      issue: 'No standard "Experience" heading',
      fix: 'Use a plain heading like "Experience" so the parser finds your jobs.',
      severity: "high",
    });
  if (!/\b(skills|tools)\b/i.test(t))
    out.push({
      issue: 'No "Skills" section',
      fix: "Add a short Skills section listing tools and methods (Figma, research, design systems).",
      severity: "medium",
    });
  if (!/[\w.+-]+@[\w-]+\.[\w.]+/.test(t))
    out.push({
      issue: "No email address found",
      fix: "Put your email in plain text at the top, not in a header image.",
      severity: "medium",
    });
  if (/\t{2,}|\S {4,}\S/.test(t))
    out.push({
      issue: "Looks like columns or a table",
      fix: "Use a single-column layout; multi-column text gets scrambled.",
      severity: "medium",
    });
  const hasPortfolio = /\b(portfolio|behance\.net|dribbble\.com|notion\.site|framer\.(website|ai)|webflow\.io|cargo\.site|[\w-]+\.(design|me|io|com|co|in)\/?(work|case|portfolio)?)\b/i.test(t.replace(/linkedin\.com\S*/gi, "").replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, ""));
  if (!hasPortfolio)
    out.push({
      issue: "No portfolio link found",
      fix: "Add your portfolio URL in plain text near your name — design screeners look for it first.",
      severity: "medium",
    });
  if (!/linkedin\.com\/in\//i.test(t))
    out.push({
      issue: "No LinkedIn profile URL",
      fix: "Add your full linkedin.com/in/… address so recruiters can match your profile.",
      severity: "medium",
    });
  const loose = t.match(DATE_LOOSE) ?? [];
  if (loose.length > 0)
    out.push({
      issue: `Dates a parser may not read (${loose.slice(0, 2).join(", ")})`,
      fix: 'Write job dates as "Mar 2022 – Present" or "03/2022 – 05/2024" so your years of experience are counted.',
      severity: "medium",
    });
  else if (/\b(experience|employment|work history)\b/i.test(t) && !DATE_STD.test(t))
    out.push({
      issue: "No readable job dates found",
      fix: 'Add a start and end date to each role, like "Jan 2021 – Present".',
      severity: "medium",
    });
  const odd = t.split("\n").map((l) => l.trim()).filter((l) => ODD_HEADINGS.test(l));
  if (odd.length > 0)
    out.push({
      issue: `Non-standard heading "${odd[0]}"`,
      fix: 'Use common headings such as "Experience", "Projects", "Education" and "Skills" so sections land in the right fields.',
      severity: "medium",
    });
  if (/[\u2605\u2606\u25CF\u25CB\u2B50]/.test(t))
    out.push({
      issue: "Skill rating dots or stars",
      fix: "Replace graphics-based ratings with plain words.",
      severity: "medium",
    });
  return out;
}

/** Plain single-stream text roughly as a parser ingests it: no styling, links as text, columns flattened. */
export function parserView(resume: string): string {
  return (resume ?? "")
    .split("\n")
    .map((l) => l.replace(/\t+|\s{4,}/g, " | ").replace(/[\u2605\u2606\u25CF\u25CB\u2B50]/g, "").trimEnd())
    .filter((l, i, a) => l.trim() || (a[i - 1] ?? "").trim())
    .join("\n")
    .trim();
}

/** Score penalty applied for formatting risks under a given ATS. */
export function atsFormatPenalty(system: string, resume: string): number {
  const s = ATS_SYSTEMS[system];
  if (!s) return 0;
  const r = formatRisks(resume);
  const pts = r.reduce((n, x) => n + (x.severity === "high" ? 8 : s.style === "legacy" ? 4 : 0), 0);
  return Math.min(25, s.style === "legacy" ? pts : Math.round(pts / 2));
}

/** Future Talent Index: the tool's own 8 published dimensions, built from the same grounded competency evidence. No job description needed. */
export const FTI_DIMENSIONS: {
  id: string;
  name: string;
  weight: number;
  comps: string[];
  skills: string[];
  tip: string;
  expectations: Record<Level, string>;
}[] = [
  {
    id: "craft",
    name: "Design Craft & Execution",
    weight: 20,
    comps: ["functional", "execution", "relevance"],
    skills: [
      "Interaction design",
      "Visual design",
      "Information architecture",
      "Wireframing & prototyping",
      "Micro-interactions & motion",
      "Responsive & fluid layouts",
      "Design tokens & theming",
      "WCAG 2.2 & inclusive design",
      "UX writing & content design",
      "Design engineering & handoff",
      "Multi-platform design",
      "Design quality & critique",
    ],
    tip: "Which flow did you ship? Name the interaction, responsive or accessibility decision you owned, the constraint you handled, and any validation or user outcome.",
    expectations: {
      "Senior Product Designer": "Own a shipped flow end to end, with explicit interaction, responsive and accessibility decisions plus validation or an outcome.",
      "Staff / Principal Designer": "Set reusable craft standards across teams and show improvements in quality, accessibility or delivery.",
      "Design Manager / Lead": "Raise team quality through critique and coaching while helping designers ship consistent, accessible work.",
      "Head / Director of Design": "Set organisation-wide experience and accessibility standards, connecting craft investment to company goals.",
    },
  },
  {
    id: "research",
    name: "Research & Human Understanding",
    weight: 10,
    comps: ["flexibility"],
    skills: [
      "Generative & evaluative research",
      "Qualitative research",
      "Quantitative research",
      "Mixed-methods synthesis",
      "Continuous discovery",
      "Usability testing",
      "Journey mapping",
      "Behavioural data triangulation",
      "Research repositories & operations",
      "Insight generation",
      "Accessibility research",
      "Human-centered design",
    ],
    tip: "What question were you answering, who participated, and which insight changed a product decision? Add sample size, method or outcome only if you know it.",
    expectations: {
      "Senior Product Designer": "Choose an appropriate method, involve users directly and show an insight changing a design or product decision.",
      "Staff / Principal Designer": "Shape research strategy across teams, triangulate evidence and make insights reusable beyond one project.",
      "Design Manager / Lead": "Build a rigorous research practice through planning, critique, coaching and shared customer knowledge.",
      "Head / Director of Design": "Make customer evidence an organisational input to strategy, investment and product quality.",
    },
  },
  {
    id: "product",
    name: "Product & Business Thinking",
    weight: 20,
    comps: ["outcomes", "strategic", "domain"],
    skills: [
      "Product thinking",
      "Business acumen",
      "Product strategy",
      "Zero-to-one discovery",
      "Business model understanding",
      "Value proposition design",
      "Product metrics & KPIs",
      "Funnel instrumentation",
      "Experiment design",
      "Unit economics awareness",
      "Prioritisation & trade-offs",
      "Commercial viability",
      "Outcome-driven design",
    ],
    tip: "Which user or business metric were you trying to move? State the trade-off you made and the actual result—conversion, activation, retention, revenue, cost or another verified measure.",
    expectations: {
      "Senior Product Designer": "Connect a design decision to a product metric and explain the user, technical or commercial trade-off.",
      "Staff / Principal Designer": "Shape multi-team product strategy with evidence of commercial reasoning and measurable outcomes.",
      "Design Manager / Lead": "Align roadmap, team capacity and design investment to measurable customer and business results.",
      "Head / Director of Design": "Connect design vision and portfolio investment to company strategy, unit economics and growth.",
    },
  },
  {
    id: "systems",
    name: "Systems & Complexity Thinking",
    weight: 10,
    comps: ["systems"],
    skills: [
      "Systems thinking",
      "Complex workflow design",
      "Enterprise UX",
      "Service design",
      "Information modeling",
      "Design architecture",
      "Data visualisation",
      "Dependency mapping",
      "State machines & exception handling",
      "API & data-contract UX",
      "Permissions & localisation",
      "Design-system governance",
      "Token architecture & adoption",
      "End-to-end experience design",
    ],
    tip: "Which workflow, platform or multi-team system did you simplify? Name the states, dependencies, governance or error cases you owned and any adoption or efficiency result.",
    expectations: {
      "Senior Product Designer": "Model a complex workflow, including dependencies, permissions, edge cases and recovery states.",
      "Staff / Principal Designer": "Create reusable architecture or governance adopted across products or teams, with evidence of leverage.",
      "Design Manager / Lead": "Coordinate systems roadmaps and shared standards across disciplines while measuring adoption and quality.",
      "Head / Director of Design": "Guide platform and service-ecosystem investments that reduce organisational complexity at scale.",
    },
  },
  {
    id: "ai",
    name: "AI & Emerging Technology Fluency",
    weight: 5,
    comps: ["ai"],
    skills: [
      "AI literacy",
      "AI experience design",
      "Agentic UX design",
      "Human-AI interaction",
      "Prompt & context engineering",
      "AI memory & context design",
      "Agent orchestration",
      "Human-in-the-loop oversight",
      "Fallback & error recovery UX",
      "Model uncertainty & explainability",
      "AI evaluation benchmarks",
      "Responsible AI, privacy & consent",
      "AI-assisted prototyping",
      "Technical prototyping with AI",
    ],
    tip: "What AI experience or prototype did you actually build? Describe the human oversight, fallback, evaluation or responsible-design decision—not just the tool name—and any tested result.",
    expectations: {
      "Senior Product Designer": "Show a concrete AI feature or prototype with explicit human oversight, fallback behaviour and evaluation.",
      "Staff / Principal Designer": "Define reusable human-AI patterns and evaluation approaches across teams, including risk and failure handling.",
      "Design Manager / Lead": "Help a team adopt AI responsibly through critique, evaluation rituals and clear quality standards.",
      "Head / Director of Design": "Set an AI experience strategy with governance, risk ownership and evidence of customer or business value.",
    },
  },
  {
    id: "critical",
    name: "Critical Thinking & Problem Solving",
    weight: 10,
    comps: ["problem", "decision"],
    skills: [
      "Problem framing",
      "Critical thinking",
      "Analytical reasoning",
      "Computational thinking",
      "First-principles thinking",
      "Hypothesis formation",
      "Assumption mapping",
      "Root cause analysis",
      "Evidence triangulation",
      "Decision making",
      "Trade-off analysis",
      "Ambiguity navigation",
      "Risk & pre-mortem analysis",
      "Second-order thinking",
    ],
    tip: "What assumption or root cause did you test? Explain the options, evidence and trade-off behind your decision, including what changed afterward.",
    expectations: {
      "Senior Product Designer": "Frame a problem, test assumptions and make an evidence-based trade-off rather than jumping to a solution.",
      "Staff / Principal Designer": "Resolve ambiguous, multi-team problems while addressing risks, dependencies and second-order effects.",
      "Design Manager / Lead": "Create clear decision frames for the team and prioritise scope, people and risk using evidence.",
      "Head / Director of Design": "Make strategic bets and investment trade-offs with explicit assumptions, risk and organisational consequences.",
    },
  },
  {
    id: "leadership",
    name: "Collaboration & Design Leadership",
    weight: 15,
    comps: ["social", "growth"],
    skills: [
      "Cross-functional collaboration",
      "Stakeholder management",
      "Communication & storytelling",
      "Design facilitation & critique",
      "Negotiation & influence",
      "Conflict resolution",
      "Design advocacy",
      "Mentoring & coaching",
      "Hiring & team development",
      "Design operations",
      "Quality bars & rituals",
      "Executive communication",
      "Organisational influence",
    ],
    tip: "Who did you align, coach or influence? Describe the disagreement or organisational barrier, what you changed, and any delivery, quality or team outcome.",
    expectations: {
      "Senior Product Designer": "Align product and engineering partners, facilitate decisions and communicate the reasoning behind the work.",
      "Staff / Principal Designer": "Influence across teams without direct authority and raise shared standards or direction.",
      "Design Manager / Lead": "Hire, mentor and grow designers while creating effective critique, planning and partnership rituals.",
      "Head / Director of Design": "Build and scale the design organisation, influence executives and connect design leadership to company outcomes.",
    },
  },
  {
    id: "learning",
    name: "Learning Agility & Innovation",
    weight: 10,
    comps: ["learning", "creative"],
    skills: [
      "Learning agility",
      "Cognitive flexibility",
      "Creative thinking",
      "Creative synthesis",
      "Experimentation",
      "Adaptability",
      "Unlearning & relearning",
      "Domain immersion",
      "Technical prototyping",
      "Reflective practice",
      "Innovation management",
      "Knowledge transfer & teaching",
      "Experiment evaluation",
    ],
    tip: "What new domain, method or technology did you learn, and what did you do differently as a result? Include an experiment, lesson or knowledge-sharing outcome.",
    expectations: {
      "Senior Product Designer": "Learn a new domain or method quickly and show how an experiment changed your approach.",
      "Staff / Principal Designer": "Turn learning into reusable practices, prototypes or knowledge that accelerate other teams.",
      "Design Manager / Lead": "Create a learning culture through coaching, experimentation and structured knowledge sharing.",
      "Head / Director of Design": "Build organisational capability for responsible innovation and adapt the design practice as technology changes.",
    },
  },
];

export const LEVELS = [
  "Senior Product Designer",
  "Staff / Principal Designer",
  "Design Manager / Lead",
  "Head / Director of Design",
] as const;
export type Level = (typeof LEVELS)[number];
/** Rubric 1 weights, kept only to show what an earlier recalculated score was. */
export const LEVEL_WEIGHTS_V1: Record<Level, Record<string, number>> = {
  "Senior Product Designer": { craft: 25, research: 15, product: 10, systems: 10, ai: 15, critical: 10, leadership: 5, learning: 10 },
  "Staff / Principal Designer": { craft: 15, research: 10, product: 15, systems: 20, ai: 15, critical: 10, leadership: 10, learning: 5 },
  "Design Manager / Lead": { craft: 10, research: 10, product: 15, systems: 10, ai: 10, critical: 10, leadership: 25, learning: 10 },
  "Head / Director of Design": { craft: 5, research: 5, product: 20, systems: 10, ai: 10, critical: 10, leadership: 30, learning: 10 },
};
/**
 * Per-level weights across the 8 Product & UX dimensions (each row sums to 100).
 * AI fluency is 5% unless the target role asks for more (see jobAsksForAi); these are product choices, not validated employer data.
 */
export const LEVEL_WEIGHTS: Record<Level, Record<string, number>> = {
  "Senior Product Designer": {
    craft: 30,
    research: 15,
    product: 15,
    systems: 10,
    ai: 5,
    critical: 10,
    leadership: 5,
    learning: 10,
  },
  "Staff / Principal Designer": {
    craft: 15,
    research: 10,
    product: 20,
    systems: 25,
    ai: 5,
    critical: 10,
    leadership: 10,
    learning: 5,
  },
  "Design Manager / Lead": {
    craft: 10,
    research: 10,
    product: 15,
    systems: 10,
    ai: 5,
    critical: 10,
    leadership: 30,
    learning: 10,
  },
  "Head / Director of Design": {
    craft: 5,
    research: 5,
    product: 25,
    systems: 10,
    ai: 5,
    critical: 10,
    leadership: 30,
    learning: 10,
  },
};
export const levelWeights = (level: Level, rubric: RubricVersion = RUBRIC_VERSION) =>
  rubric === 1 ? LEVEL_WEIGHTS_V1[level] : LEVEL_WEIGHTS[level];
/**
 * What public design career ladders (e.g. those collected on progression.fyi) commonly describe at each level.
 * Display-only guidance: it never changes weights or scores.
 */
export const LEVEL_LADDER: Record<Level, string[]> = {
  "Senior Product Designer": [
    "Owns features end to end, from problem framing to shipped outcome",
    "Shows research and data shaping decisions",
    "Measures impact with product metrics",
  ],
  "Staff / Principal Designer": [
    "Influences work across several teams, not just one",
    "Sets standards: design systems, patterns, quality bars",
    "Explains trade-offs and the business reasoning behind them",
  ],
  "Design Manager / Lead": [
    "Hires, mentors and grows designers",
    "Runs team rituals such as critique and planning",
    "Aligns design with product and engineering partners",
  ],
  "Head / Director of Design": [
    "Sets design vision and strategy with senior leadership",
    "Builds and scales the design organisation",
    "Ties design work to company goals and revenue",
  ],
};
export const LEVEL_EXAMPLES: Record<Level, string> = {
  "Senior Product Designer":
    "Redesigned onboarding end to end after 15 usability sessions, lifting activation 12%.",
  "Staff / Principal Designer":
    "Built the token-based design system adopted by 6 squads, cutting UI build time 30%.",
  "Design Manager / Lead":
    "Hired and mentored 5 designers and set up critique rituals that halved rework.",
  "Head / Director of Design":
    "Set the design vision with the CPO, grew the org to 20 and tied design OKRs to revenue.",
};
export type LevelBasis = "title" | "years" | "entry";
/** Title decides Manager and Director. Years alone reach Staff at most, because tenure does not establish people-leadership scope. */
export function explainLevel(years: number, role: string): { level: Level; basis: LevelBasis } {
  const r = role.toLowerCase();
  if (/\b(head|director|vp|vice president|chief|cdo)\b/.test(r)) return { level: "Head / Director of Design", basis: "title" };
  if (/\b(manager|lead)\b/.test(r)) return { level: "Design Manager / Lead", basis: "title" };
  if (/\b(staff|principal)\b/.test(r)) return { level: "Staff / Principal Designer", basis: "title" };
  if (years >= 6) return { level: "Staff / Principal Designer", basis: "years" };
  return { level: "Senior Product Designer", basis: "entry" };
}
/** Deterministic level from title keywords first, then years of experience. */
export function inferLevel(years: number, role: string): Level {
  return explainLevel(years, role).level;
}

/**
 * Rubric 2: the strongest competency sets the score and the other competencies in the dimension can add
 * up to 15% of the remaining headroom, so one perfect line reaches the same ceiling in every dimension.
 * Rubric 1 gave 70% to the strongest and 30% to the mean including empty competencies, which capped multi-competency dimensions lower.
 */
export function dimensionEvidenceScore(vals: number[], rubric: RubricVersion = RUBRIC_VERSION) {
  if (!vals.length) return 0;
  if (rubric === 1) {
    const best = Math.max(...vals);
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    return Math.round(best * 0.7 + mean * 0.3);
  }
  const [best = 0, ...others] = [...vals].sort((a, b) => b - a);
  const support = others.length ? others.reduce((a, b) => a + b, 0) / others.length / 100 : 0;
  return Math.round(best + (100 - best) * 0.15 * support);
}

const quoteKey = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
/** A line earns full credit for the competency it supports best, half for a second, and nothing for a third. */
export const REUSE_CREDIT = [1, 0.5] as const;
/** Credit multiplier per competency when one resume line was cited for several of them. */
export function reuseCredit(
  competencies: Record<string, CompEvidence>,
  rubric: RubricVersion = RUBRIC_VERSION,
): Record<string, number> {
  if (rubric === 1) return {};
  const groups: { key: string; items: { id: string; raw: number }[] }[] = [];
  for (const comp of COMPETENCIES) {
    const e = competencies[comp.id];
    if (!e) continue;
    const key = quoteKey(e.quote);
    const item = { id: comp.id, raw: competencyScore(e, 50, rubric) ?? 0 };
    // The same line can be quoted in full or in part, so one quote contained in another counts as the same line.
    const group = groups.find(
      (g) =>
        g.key === key ||
        (key.length >= 20 && g.key.length >= 20 && (g.key.includes(key) || key.includes(g.key))),
    );
    if (group) group.items.push(item);
    else groups.push({ key, items: [item] });
  }
  const out: Record<string, number> = {};
  for (const g of groups) {
    g.items
      .sort((a, b) => b.raw - a.raw)
      .forEach((item, i) => {
        out[item.id] = REUSE_CREDIT[i] ?? 0;
      });
  }
  return out;
}

export function futureTalentIndex(
  c: Pick<Candidate, "competencies">,
  level?: Level,
  weights?: Record<string, number>,
  rubric: RubricVersion = RUBRIC_VERSION,
) {
  const lw = weights ?? (level ? levelWeights(level, rubric) : undefined);
  const credit = reuseCredit(c.competencies, rubric);
  const dims = FTI_DIMENSIONS.map((d) => {
    const vals = d.comps.map((id) =>
      Math.round((competencyScore(c.competencies[id], 50, rubric) ?? 0) * (credit[id] ?? 1)),
    );
    const score = dimensionEvidenceScore(vals, rubric);
    const quotes = d.comps.map((id) => c.competencies[id]?.quote).filter((q): q is string => !!q);
    // Lines already counted for a stronger competency; listed so a reduced score is explained, not silent.
    const reused = d.comps
      .filter((id) => c.competencies[id] && (credit[id] ?? 1) < 1)
      .map((id) => c.competencies[id]!.quote);
    return { ...d, weight: lw?.[d.id] ?? d.weight, score, quotes, reused };
  });
  const total = Math.round(dims.reduce((a, d) => a + d.score * d.weight, 0) / 100);
  return { total, dims };
}
