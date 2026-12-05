import { useId } from "react";
import { RotateCcw } from "lucide-react";
import { FTI_DIMENSIONS, LEVELS, LEVEL_LADDER, LEVEL_WEIGHTS, type Level, type LevelBasis } from "@/lib/scoring";
import { ARCHETYPES, type ArchetypeId, type Emphasis, type WeightMap } from "@/lib/weights";
import { Button } from "@/components/ui/button";

export type Lens = ArchetypeId | "level";
const NAMES: Record<Lens, string> = {
  level: "Same type of role as now", product: "Product design", research: "Research",
  systems: "Design systems", leader: "Design leadership",
};
const BASIS_NOTE: Record<LevelBasis, string> = {
  title: "Read from your most recent job title.",
  years: "Estimated from years of experience alone — pick the level that fits you.",
  entry: "No senior title found, so you're benchmarked against Senior Product Designer, the lowest level here. Junior and mid-level roles aren't scored separately.",
};

export function WeightLens({ level, onLevel, detected, basis, aiRaised, readAs, lens, onLens, emphasis, onEmphasis, weights, baseline, total }: {
  level: Level; onLevel: (l: Level) => void; detected: Level; basis?: LevelBasis; aiRaised?: boolean; readAs: string;
  lens: Lens; onLens: (l: Lens) => void;
  emphasis: Partial<Record<string, Emphasis>>;
  onEmphasis: (e: Partial<Record<string, Emphasis>>) => void;
  weights: WeightMap; baseline: number; total: number;
}) {
  const id = useId();
  const tuned = Object.values(emphasis).some((v) => v && v !== "standard"); // legacy adjustments, cleared on reset
  const custom = lens !== "level" || tuned;
  const delta = total - baseline;
  const ordered = [...FTI_DIMENSIONS].sort((a, b) => (weights[b.id] ?? 0) - (weights[a.id] ?? 0));
  const leading = ordered.slice(0, 2);
  return (
    <section aria-label="Benchmark target" className="space-y-4 border-t p-4 sm:p-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
        <div className="min-w-0">
          <h3 className="text-base font-semibold">Benchmark</h3>
          <p className="mt-1 text-sm text-muted-foreground">Compare your resume with the role you want next.</p>
        </div>
        {custom && <Button variant="ghost" className="h-10" onClick={() => { onLens("level"); onEmphasis({}); }}>
          <RotateCcw className="size-4" />Reset
        </Button>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-1.5">
          <label htmlFor={`${id}-level`} className="text-sm font-medium">Current level</label>
          <select id={`${id}-level`} className="h-10 w-full min-w-0 rounded-md border bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring" value={level} onChange={(e) => onLevel(e.target.value as Level)}>
            {LEVELS.map((l) => <option key={l} value={l}>{l}{l === detected ? " (from your CV)" : ""}</option>)}
          </select>
          {basis && <p className="text-xs text-muted-foreground">{level === detected ? BASIS_NOTE[basis] : "Chosen by you. Your resume and evidence don't change."}</p>}
        </div>
        <div className="min-w-0 space-y-1.5">
          <label htmlFor={`${id}-focus`} className="text-sm font-medium">Target role</label>
          <select id={`${id}-focus`} className="h-10 w-full min-w-0 rounded-md border bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring" value={lens} onChange={(e) => onLens(e.target.value as Lens)}>
            <option value="level">{NAMES.level}</option>
            {ARCHETYPES.map((a) => <option key={a.id} value={a.id}>{NAMES[a.id]}</option>)}
          </select>
        </div>
      </div>
      <div className="space-y-2 rounded-md bg-muted/40 p-3 text-sm" aria-live="polite">
        <div className="flex h-2 w-full overflow-hidden rounded-full" aria-hidden>
          {ordered.map((d, i) => <div key={d.id} title={`${d.name} ${weights[d.id] ?? 0}%`} className={i < 2 ? "bg-primary" : "bg-muted-foreground/30"} style={{ width: `${weights[d.id] ?? 0}%`, borderRight: "1px solid var(--background)" }} />)}
        </div>
        <p>Matters most: <strong>{leading.map((d) => `${d.name} (${weights[d.id] ?? 0}%)`).join(", ")}</strong></p>
        {custom && <p className="text-xs">Score for this role: <strong>{total}</strong> <span className="text-muted-foreground">(was {baseline}, {delta > 0 ? "+" : ""}{delta})</span></p>}
        <p className="text-xs text-muted-foreground">Your resume and evidence don't change.</p>
        {aiRaised && <p className="text-xs text-muted-foreground">AI fluency counts more here because the job you pasted asks for AI. Reset returns to the {level} default of {LEVEL_WEIGHTS[level]["ai"]}%.</p>}
      </div>
      <details className="text-sm">
        <summary className="flex min-h-10 cursor-pointer items-center font-medium">What {level} roles usually expect</summary>
        <ul className="list-disc space-y-0.5 pl-5 text-xs text-muted-foreground">
          {LEVEL_LADDER[level].map((x) => <li key={x}>{x}</li>)}
        </ul>
        <p className="mt-2 text-xs text-muted-foreground">From public design career ladders (e.g. progression.fyi). Level detected from {readAs} — an estimate, not a seniority assessment.</p>
      </details>
    </section>
  );
}