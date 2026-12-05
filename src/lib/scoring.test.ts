import { describe, expect, it } from "vitest";
import { competencyScore, evaluate, matchMode, transferCredit } from "./scoring";
import { SEED_CANDIDATES, SEED_JOBS } from "./seed";

const job = SEED_JOBS[0]!;
const tomas = SEED_CANDIDATES.find((c) => c.id === "c-tomas")!;
const ana = SEED_CANDIDATES.find((c) => c.id === "c-ana")!;

describe("scoring rules", () => {
  it("slider bands map to the PRD modes", () => {
    expect(matchMode(20)).toBe("Exact Match");
    expect(matchMode(50)).toBe("Balanced Match");
    expect(matchMode(81)).toBe("Potential-led Match");
  });
  it("default weights are 30/40/30", () => {
    expect(job.weights).toEqual({ JR: 30, FR: 40, HP: 30 });
  });
  it("missing mandatory requirement is flagged even with high future readiness", () => {
    expect(evaluate({ ...job, flexibility: 100 }, tomas).status).toBe(
      "Significant gaps identified",
    );
  });
  it("essential requirements are never waived by flexibility", () => {
    const strictJob = {
      ...job,
      flexibility: 100,
      mandatory: [{ name: "Product design experience", essential: true }],
    };
    expect(evaluate(strictJob, tomas).mandatoryOk).toBe(false);
    expect(
      evaluate(
        { ...strictJob, mandatory: [{ name: "Product design experience", essential: false }] },
        tomas,
      ).mandatoryOk,
    ).toBe(true);
  });
  it("insufficient evidence gives no composite score", () => {
    expect(evaluate(job, ana).composite).toBeNull();
  });
  it("transferable evidence earns more credit when flexible", () => {
    expect(transferCredit(0)).toBeCloseTo(0.3);
    expect(transferCredit(100)).toBe(1);
  });
});

import { DESIGN_LEVELS, SCREEN_LENSES } from "./scoring";
describe("design presets", () => {
  it("weights total 100", () => {
    for (const p of [...Object.values(DESIGN_LEVELS), ...Object.values(SCREEN_LENSES)])
      expect(p.weights.JR + p.weights.FR + p.weights.HP).toBe(100);
  });
  it("recruiter screen is the strictest lens", () => {
    expect(SCREEN_LENSES["Recruiter screen"]!.flexibility).toBeLessThan(
      SCREEN_LENSES["VP / Head of Design"]!.flexibility,
    );
  });
});

import { ATS_SYSTEMS, atsFormatPenalty, formatRisks } from "./scoring";
describe("illustrative screening profiles", () => {
  it("ships 8 fixed profiles: 4 strict and 4 context-aware", () => {
    expect(Object.keys(ATS_SYSTEMS).sort()).toEqual(
      [
        "Ashby",
        "BambooHR",
        "Greenhouse",
        "Lever",
        "SuccessFactors",
        "Taleo",
        "Workday",
        "iCIMS",
      ].sort(),
    );
    const strict = Object.entries(ATS_SYSTEMS).filter(([, s]) => s.style === "legacy");
    const semantic = Object.entries(ATS_SYSTEMS).filter(([, s]) => s.style === "semantic");
    expect(strict).toHaveLength(4);
    expect(semantic).toHaveLength(4);
    for (const [, s] of [...strict, ...semantic]) expect(s.how.length).toBeGreaterThan(10);
  });
  it("keeps the strictest and most flexible profile settings deterministic", () => {
    const flex = Object.values(ATS_SYSTEMS).map((s) => s.flexibility);
    expect(ATS_SYSTEMS["Taleo"]!.flexibility).toBe(Math.min(...flex));
    expect(ATS_SYSTEMS["Ashby"]!.flexibility).toBe(Math.max(...flex));
  });
  it("keeps strict profiles less flexible than contextual profiles", () => {
    expect(ATS_SYSTEMS["Workday"]!.flexibility).toBeLessThan(
      ATS_SYSTEMS["Greenhouse"]!.flexibility,
    );
    expect(ATS_SYSTEMS["Workday"]!.flexibility).toBeLessThan(ATS_SYSTEMS["Ashby"]!.flexibility);
  });
  it("applies a larger formatting penalty in the strict profile than the flexible profile", () => {
    const bad = "Jane  Designer\tPortfolio\t\tLead";
    expect(formatRisks(bad).length).toBeGreaterThan(0);
    expect(atsFormatPenalty("Workday", bad)).toBeGreaterThan(atsFormatPenalty("Ashby", bad));
  });
});

import { FTI_DIMENSIONS, futureTalentIndex, validatedEvidenceLevel } from "./scoring";
describe("Future Talent Index", () => {
  it("weights total 100 across 8 dimensions", () => {
    expect(FTI_DIMENSIONS).toHaveLength(8);
    expect(FTI_DIMENSIONS.reduce((a, d) => a + d.weight, 0)).toBe(100);
  });
  it("defines a deep competency taxonomy and specific expectations at every level", () => {
    for (const d of FTI_DIMENSIONS) {
      expect(d.skills.length).toBeGreaterThanOrEqual(12);
      expect(Object.keys(d.expectations).sort()).toEqual([...LEVELS].sort());
      expect(d.tip).toContain("?");
    }
  });
  it("reserves full Impact credit for quotes containing measurable evidence", () => {
    expect(validatedEvidenceLevel(4, "Redesigned checkout and improved the experience")).toBe(3);
    expect(validatedEvidenceLevel(4, "Redesigned checkout, lifting conversion 18%")).toBe(4);
    expect(validatedEvidenceLevel(4, "Halved support rework after simplifying the flow")).toBe(4);
    const activity = { proficiency: 5, level: 4 as const, quote: "Redesigned checkout and improved the experience", source: "" };
    const impact = { ...activity, quote: "Redesigned checkout, lifting conversion 18%" };
    expect(competencyScore(activity, 50)).toBe(85);
    expect(competencyScore(impact, 50)).toBe(100);
  });
  it("empty resume scores 0, full impact evidence scores 100", () => {
    expect(futureTalentIndex({ competencies: {} }).total).toBe(0);
    const all = Object.fromEntries(
      FTI_DIMENSIONS.flatMap((d) => d.comps).map((id) => [
        id,
        { proficiency: 5, level: 4 as const, quote: `Delivered ${id} growth of 20%`, source: "" },
      ]),
    );
    expect(futureTalentIndex({ competencies: all }).total).toBe(100);
  });
});

import { LEVELS, LEVEL_WEIGHTS, inferLevel } from "./scoring";
describe("Seniority levels", () => {
  it("each level's weights sum to 100", () => {
    for (const l of LEVELS)
      expect(Object.values(LEVEL_WEIGHTS[l]).reduce((a, b) => a + b, 0)).toBe(100);
  });
  it("title wins over years", () => {
    expect(inferLevel(4, "Head of Design")).toBe("Head / Director of Design");
    expect(inferLevel(15, "Design Manager")).toBe("Design Manager / Lead");
    expect(inferLevel(3, "Principal Designer")).toBe("Staff / Principal Designer");
  });
  it("falls back to years, but years alone never make a Director", () => {
    expect(inferLevel(4, "Product Designer")).toBe("Senior Product Designer");
    expect(inferLevel(8, "Product Designer")).toBe("Staff / Principal Designer");
    expect(inferLevel(13, "")).toBe("Staff / Principal Designer");
    expect(inferLevel(25, "Senior Product Designer")).toBe("Staff / Principal Designer");
  });
});

import { dimensionEvidenceScore } from "./scoring";
import { ARCHETYPES, applyEmphasis, baseWeights, jobAsksForAi } from "./weights";
describe("Rubric weighting", () => {
  it("one strong competency no longer zeroes a dimension", () => {
    expect(dimensionEvidenceScore([80, 0, 0], 1)).toBe(64);
    expect(dimensionEvidenceScore([80, 0, 0])).toBe(80);
    expect(dimensionEvidenceScore([])).toBe(0);
  });
  it("only a job that names AI raises AI fluency above its default", () => {
    expect(jobAsksForAi("Design AI-powered features and agentic workflows")).toBe(true);
    expect(jobAsksForAi("Own the AI experience for our assistant")).toBe(true);
    expect(jobAsksForAi("Design checkout flows. Real estate agent tools. Maintain the design system.")).toBe(false);
    expect(jobAsksForAi("")).toBe(false);
    const raised = applyEmphasis(baseWeights("level", "Senior Product Designer"), { ai: "high" });
    expect(raised["ai"]).toBe(10);
    expect(Object.values(raised).reduce((a, b) => a + b, 0)).toBe(100);
  });
  it("every archetype covers 8 dimensions and sums to 100", () => {
    for (const a of ARCHETYPES) {
      expect(Object.keys(a.weights)).toHaveLength(8);
      expect(Object.values(a.weights).reduce((x, y) => x + y, 0)).toBe(100);
    }
  });
  it("High emphasis doubles before rescaling and still sums to 100", () => {
    const w = applyEmphasis(baseWeights("level", "Senior Product Designer"), { research: "high" });
    expect(Object.values(w).reduce((a, b) => a + b, 0)).toBe(100);
    expect(w["research"]).toBe(26); // 30 / 115
    expect(applyEmphasis(baseWeights("leader", "Senior Product Designer"), {})["leadership"]).toBe(35);
  });
  it("custom weights change the total deterministically", () => {
    const c = { competencies: { growth: { proficiency: 5, level: 4 as const, quote: "x", source: "" } } };
    const lead = futureTalentIndex(c, undefined, baseWeights("leader", "Senior Product Designer")).total;
    const res = futureTalentIndex(c, undefined, baseWeights("research", "Senior Product Designer")).total;
    expect(lead).toBeGreaterThan(res);
    expect(futureTalentIndex(c, undefined, baseWeights("leader", "Senior Product Designer")).total).toBe(lead);
  });
});

import { parserView } from "./scoring";
describe("Parsing checks", () => {
  const base = "Jane Doe jane@x.com linkedin.com/in/jane janedoe.design\nExperience\nDesigner Mar 2022 â€“ Present\nSkills Figma";
  const issues = (t: string) => formatRisks(t).map((r) => r.issue);
  it("flags a missing portfolio link", () => {
    expect(issues(base).some((i) => i.includes("portfolio"))).toBe(false);
    expect(issues(base.replace(" janedoe.design", "")).some((i) => i.includes("portfolio"))).toBe(true);
  });
  it("flags season dates", () => {
    expect(issues(base).some((i) => i.startsWith("Dates"))).toBe(false);
    expect(issues(base.replace("Mar 2022", "Spring 2022")).some((i) => i.startsWith("Dates"))).toBe(true);
  });
  it("flags creative headings", () => {
    expect(issues(base + "\nMy Journey").some((i) => i.includes("My Journey"))).toBe(true);
  });
  it("parser view flattens columns", () => {
    expect(parserView("Lead\t\tFigma")).toBe("Lead | Figma");
  });
});

import { COMPETENCIES, explainLevel } from "./scoring";
const ev = (quote: string, proficiency = 5, level: 1 | 2 | 3 | 4 | 5 = 4) => ({
  proficiency,
  level,
  quote,
  source: "Experience",
});
describe("Rubric 2", () => {
  it("explains how a level was chosen", () => {
    expect(explainLevel(2, "Product Designer")).toEqual({
      level: "Senior Product Designer",
      basis: "entry",
    });
    expect(explainLevel(13, "Senior Product Designer")).toEqual({
      level: "Staff / Principal Designer",
      basis: "years",
    });
    expect(explainLevel(3, "Principal Designer")).toEqual({
      level: "Staff / Principal Designer",
      basis: "title",
    });
    const cases = [
      [2, ""],
      [7, "Lead UX Designer"],
      [13, "Senior Product Designer"],
    ] as const;
    for (const [years, role] of cases)
      expect(explainLevel(years, role).level).toBe(inferLevel(years, role));
  });
  it("one perfect quote reaches the same ceiling in every dimension", () => {
    const ceiling = (rubric: 1 | 2) =>
      Object.fromEntries(
        FTI_DIMENSIONS.map((d) => {
          const c = { [d.comps[0]!]: ev("Cut churn 32% by redesigning onboarding") };
          const dims = futureTalentIndex({ competencies: c }, undefined, undefined, rubric).dims;
          return [d.id, dims.find((x) => x.id === d.id)!.score];
        }),
      );
    expect(Object.values(ceiling(2))).toEqual(Array(8).fill(100));
    expect(ceiling(1)).toMatchObject({ craft: 80, research: 100, critical: 85 });
  });
  it("a line cited for several competencies earns full credit once, half once more, then nothing", () => {
    const quote = "Led the design system migration across 4 product teams, cutting UI defects 32%";
    const level = "Senior Product Designer";
    const total = (ids: string[], rubric: 1 | 2) =>
      futureTalentIndex(
        { competencies: Object.fromEntries(ids.map((id) => [id, ev(quote, 4)])) },
        level,
        undefined,
        rubric,
      ).total;
    const five = ["systems", "execution", "outcomes", "social", "strategic"];
    expect([total(["execution"], 2), total(five, 2)]).toEqual([24, 30]);
    expect([total(["execution"], 1), total(five, 1)]).toEqual([16, 35]);
  });
  it("treats a shortened quote of the same line as the same line", () => {
    const full = "Led the design system migration across 4 product teams, cutting UI defects 32%";
    const part = "design system migration across 4 product teams";
    const { dims } = futureTalentIndex(
      { competencies: { execution: ev(full, 4), systems: ev(part, 4) } },
      "Senior Product Designer",
    );
    expect(dims.find((d) => d.id === "systems")!.reused).toEqual([part]);
    expect(dims.find((d) => d.id === "craft")!.reused).toEqual([]);
  });
  it("AI fluency is 5% at every level, so perfect non-AI evidence reaches 95", () => {
    for (const l of LEVELS) expect(LEVEL_WEIGHTS[l]["ai"]).toBe(5);
    const noAi = Object.fromEntries(
      COMPETENCIES.filter((c) => c.id !== "ai").map((c) => [c.id, ev(`Delivered ${c.id} gains of 20%`)]),
    );
    expect(LEVELS.map((l) => futureTalentIndex({ competencies: noAi }, l).total)).toEqual([95, 95, 95, 95]);
    expect(LEVELS.map((l) => futureTalentIndex({ competencies: noAi }, l, undefined, 1).total)).toEqual([85, 85, 90, 90]);
  });
  it("Impact needs a measured outcome, not a year, version or team size", () => {
    for (const q of [
      "Designed the onboarding flow in 2022",
      "Worked with a team of 4 on WCAG 2.2 audits",
      "Led discovery interviews with 18 clinicians",
      "Reduced support tickets significantly after the redesign",
    ])
      expect(validatedEvidenceLevel(4, q)).toBe(3);
    for (const q of [
      "Cut onboarding drop-off by thirty percent",
      "Shortened checkout from 5 steps to 2",
      "Design system used by 6 product teams",
      "Grew the design-led funnel to ₹2.1Cr annualised",
      "Reduced review time by 3 days",
    ])
      expect(validatedEvidenceLevel(4, q)).toBe(4);
    expect(validatedEvidenceLevel(4, "Designed the onboarding flow in 2022", 1)).toBe(4);
  });
});
