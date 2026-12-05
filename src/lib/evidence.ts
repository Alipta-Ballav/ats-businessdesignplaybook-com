import {
  COMPETENCIES,
  hasMeasuredOutcome,
  validatedEvidenceLevel,
  type CompEvidence,
  type EvidenceLevel,
  type Requirement,
} from "./scoring";

export type Extracted = {
  name: string;
  role: string;
  years: number;
  domain: string;
  requirements: Requirement[];
  mandatory: Record<string, "met" | "transferable" | "missing">;
  competencies: Record<string, CompEvidence>;
};

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** A quote only counts as evidence if it actually appears in the resume (guards against invented evidence). */
export function isGrounded(quote: string, resume: string) {
  const q = norm(quote);
  return q.length >= 8 && norm(resume).includes(q);
}

const SKILLS_HEADING =
  /^(?:(?:technical|core|key|design|professional|soft|hard)\s+)?(?:skills?|tools?|technolog(?:y|ies)|tech stack|software|expertise|competenc(?:y|ies)|strengths|toolkit)(?:\s*(?:&|and|\/)\s*\w+)?\s*:?$/i;
const OTHER_HEADING =
  /^(?:summary|profile|about(?: me)?|objective|(?:professional |work |relevant )?experience|work history|employment(?: history)?|projects?|education|certifications?|awards?|publications?|languages?|interests?|volunteer(?:ing)?|achievements?|portfolio|references?|contact)\s*:?$/i;
const SKILLS_LABEL = /^(?:skills?|tools?|technolog(?:y|ies)|tech stack|software)\s*:\s*\S/i;

/**
 * Lines inside a Skills/Tools list name capabilities without showing them used, so they can only be "Claimed".
 * A measured outcome on such a line is still treated as evidence. Grounding itself is unchanged.
 */
export function isSkillsListQuote(quote: string, resume: string) {
  const q = norm(quote);
  if (q.length < 8 || hasMeasuredOutcome(quote)) return false;
  let inSkills = false;
  for (const raw of resume.split("\n")) {
    const line = raw.trim().replace(/^[#*\-•▪●–\s]+/, "");
    if (!line) continue;
    const heading = line.length <= 40 && !/[.;]$/.test(line);
    if (heading && SKILLS_HEADING.test(line)) {
      inSkills = true;
      continue;
    }
    if (heading && OTHER_HEADING.test(line)) {
      inSkills = false;
      continue;
    }
    if (norm(line).includes(q)) return inSkills || SKILLS_LABEL.test(line);
  }
  return false;
}

type RawComp = {
  id: string;
  proficiency: number;
  level: number;
  transferable: boolean;
  quote: string;
  source: string;
};
type RawMand = { name: string; value: string };

export function normalizeExtraction(
  raw: {
    name: string;
    role: string;
    years: number;
    domain: string;
    requirements: Requirement[];
    mandatory: RawMand[];
    competencies: RawComp[];
  },
  resume: string,
): Extracted {
  const ids = new Set(COMPETENCIES.map((c) => c.id));
  const competencies: Record<string, CompEvidence> = {};
  for (const c of raw.competencies) {
    if (!ids.has(c.id) || competencies[c.id] || !isGrounded(c.quote, resume)) continue;
    const level = validatedEvidenceLevel(
      Math.max(1, Math.min(5, Math.round(c.level))) as EvidenceLevel,
      c.quote,
    );
    competencies[c.id] = {
      proficiency: Math.max(1, Math.min(5, Math.round(c.proficiency))),
      level: isSkillsListQuote(c.quote, resume) ? 1 : level,
      transferable: !!c.transferable,
      quote: c.quote.trim().slice(0, 300),
      source: (c.source || "Resume").slice(0, 60),
    };
  }
  const mandatory: Extracted["mandatory"] = {};
  for (const m of raw.mandatory) {
    mandatory[m.name] = m.value === "met" || m.value === "transferable" ? m.value : "missing";
  }
  return {
    name: raw.name.trim() || "Unnamed candidate",
    role: raw.role.trim(),
    domain: raw.domain.trim(),
    years: Math.max(0, Math.min(60, Math.round(raw.years || 0))),
    requirements: raw.requirements
      .filter((r) => r.name.trim())
      .slice(0, 8)
      .map((r) => ({ name: r.name.trim(), essential: !!r.essential })),
    mandatory,
    competencies,
  };
}
