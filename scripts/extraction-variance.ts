/**
 * Measures how much a score moves when the same resume is read again by the real model.
 *
 *   LOVABLE_API_KEY=... bun run scripts/extraction-variance.ts [runs]
 *
 * Needs the AI gateway key and makes (resumes x runs) model calls. It prints each golden resume's total under
 * Rubric 2 for every run, the spread, and which competencies changed level between runs. It never writes anywhere.
 * Acceptance for Rubric 2F: state the measured spread in the changelog before calling extraction stable.
 */
import { extractEvidence } from "../src/lib/ai/extract.server";
import { normalizeExtraction } from "../src/lib/evidence";
import { GOLDEN } from "../src/lib/golden-rubric";
import { futureTalentIndex, inferLevel } from "../src/lib/scoring";

const runs = Math.max(2, Number(process.argv[2] ?? 5));
if (!process.env["LOVABLE_API_KEY"]) {
  console.error("LOVABLE_API_KEY is not set; nothing was run.");
  process.exit(1);
}

for (const g of GOLDEN) {
  const totals: number[] = [];
  const evidenceLevels = new Map<string, Set<number>>();
  for (let i = 0; i < runs; i++) {
    const raw = await extractEvidence({
      resume: g.resume,
      jobTitle: "Future Talent Index",
      jobDescription: "",
      requirements: [],
    });
    const ev = normalizeExtraction(raw, g.resume);
    totals.push(futureTalentIndex(ev, inferLevel(ev.years, ev.role)).total);
    for (const [id, c] of Object.entries(ev.competencies)) {
      const seen = evidenceLevels.get(id) ?? new Set<number>();
      seen.add(c.level);
      evidenceLevels.set(id, seen);
    }
  }
  const unstable = [...evidenceLevels]
    .filter(([, s]) => s.size > 1)
    .map(([id, s]) => `${id}:${[...s].sort().join("/")}`);
  console.log(
    `${g.id.padEnd(10)} totals ${totals.join(", ")} · spread ${Math.max(...totals) - Math.min(...totals)} · level changes ${unstable.join(" ") || "none"}`,
  );
}
