import { describe, expect, it } from "vitest";
import { normalizeExtraction } from "./evidence";
import { GOLDEN } from "./golden-rubric";
import { futureTalentIndex, inferLevel } from "./scoring";

const base = { name: "G", role: "", years: 0, domain: "", requirements: [], mandatory: [] };
const read = (id: string) => {
  const g = GOLDEN.find((x) => x.id === id)!;
  const out = normalizeExtraction(
    {
      ...base,
      role: g.role,
      years: g.years,
      competencies: g.raw.map((r) => ({ ...r, transferable: false, source: "x" })),
    },
    g.resume,
  );
  const level = inferLevel(g.years, g.role);
  return {
    out,
    level,
    v2: futureTalentIndex(out, level),
    v1: futureTalentIndex(out, level, undefined, 1),
  };
};

describe("golden resumes under Rubric 2", () => {
  it("keeps every grounded line and drops only the invented one", () => {
    for (const g of GOLDEN) {
      const kept = Object.keys(read(g.id).out.competencies).length;
      expect(kept).toBe(g.raw.length - (g.id === "thin" ? 1 : 0));
    }
  });
  it("caps skills-list lines at Claimed, even when the model rated them higher", () => {
    expect(read("junior").out.competencies["learning"]?.level).toBe(1);
    expect(read("thin").out.competencies["functional"]?.level).toBe(1);
    expect(read("senior-ic").out.competencies["learning"]?.level).toBe(3);
  });
  it("records each profile's level and totals under Rubric 2 and Rubric 1", () => {
    const totals = Object.fromEntries(
      GOLDEN.map((g) => {
        const r = read(g.id);
        return [g.id, [r.level, r.v2.total, r.v1.total]];
      }),
    );
    // [level, Rubric 2, Rubric 1 on the same evidence]. Rubric 2 runs a few points higher here because equal
    // ceilings and the lower AI weight outweigh the reuse cap and the stricter Impact guard.
    expect(totals).toEqual({
      junior: ["Senior Product Designer", 37, 32],
      "senior-ic": ["Staff / Principal Designer", 70, 66],
      leader: ["Design Manager / Lead", 74, 64],
      thin: ["Senior Product Designer", 17, 13],
    });
  });
  it("orders profiles by evidence strength, not by wording volume", () => {
    const t = (id: string) => read(id).v2.total;
    expect(t("thin")).toBeLessThan(t("junior"));
    expect(t("junior")).toBeLessThan(t("senior-ic"));
  });
  it("shows the shared line as reduced credit instead of hiding it", () => {
    const craft = read("junior").v2.dims.find((d) => d.id === "product")!;
    expect(craft.reused.length).toBeGreaterThan(0);
  });
});
