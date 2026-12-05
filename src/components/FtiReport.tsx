import { useState } from "react";
import { futureTalentIndex, explainLevel, type Candidate, type Level } from "@/lib/scoring";
import { Card, ScoreRing } from "@/components/ui-bits";
import { WeightLens, type Lens } from "@/components/WeightLens";
import { applyEmphasis, baseWeights, jobAsksForAi, type Emphasis } from "@/lib/weights";
import { RubricChangelog } from "@/components/RubricChangelog";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useQueueNavigation } from "@/components/ReportTabs";
import { GAP_BELOW } from "@/lib/fixer";

const GROUPS: { name: string; ids: string[] }[] = [
  { name: "Craft & research", ids: ["craft", "research"] },
  { name: "Product & systems", ids: ["product", "systems"] },
  { name: "Thinking & leadership", ids: ["critical", "leadership"] },
  { name: "Frontier & growth", ids: ["ai", "learning"] },
];
const GROUP_BY_ID = new Map(GROUPS.flatMap((group) => group.ids.map((id) => [id, group.name])));

const band = (score: number, hasEvidence: boolean) =>
  score >= 70
    ? { label: "Strong", cls: "bg-success/15 text-success", bar: "bg-success" }
    : score >= GAP_BELOW
      ? { label: "Solid", cls: "bg-secondary text-secondary-foreground", bar: "bg-foreground/60" }
      : hasEvidence
        ? { label: "Needs depth", cls: "bg-warning/15 text-warning", bar: "bg-warning" }
        : { label: "No evidence", cls: "bg-destructive/10 text-destructive", bar: "bg-destructive" };

export function FtiReport({
  c,
  onFix,
  fixLabel,
  jobText,
}: {
  c: Pick<Candidate, "competencies"> & Partial<Pick<Candidate, "years" | "role">>;
  onFix?: () => void;
  fixLabel?: string;
  jobText?: string;
}) {
  const navigateQueue = useQueueNavigation();
  const { level: detected, basis } = explainLevel(c.years ?? 0, c.role ?? "");
  const aiAsked = jobAsksForAi(jobText);
  const [level, setLevel] = useState<Level>(detected);
  const [lens, setLens] = useState<Lens>("level");
  const [emphasis, setEmphasis] = useState<Partial<Record<string, Emphasis>>>(aiAsked ? { ai: "high" } : {});
  const weights = applyEmphasis(baseWeights(lens, level), emphasis);
  const baseline = futureTalentIndex(c, level).total;
  const { total, dims } = futureTalentIndex(c, level, weights);
  const weak = [...dims]
    .filter((d) => d.score < GAP_BELOW)
    .sort((a, b) => b.weight * (GAP_BELOW - b.score) - a.weight * (GAP_BELOW - a.score));
  const verified = dims.filter((d) => d.quotes.length > 0).length;
  const byId = Object.fromEntries(dims.map((d) => [d.id, d]));

  return (
    <div className="space-y-5">
      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
          <div className="max-w-xl space-y-1.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Full resume evidence report</p>
            <h2 className="font-display text-xl font-semibold tracking-tight">What your resume shows — and what it does not yet show</h2>
            <p className="text-sm text-muted-foreground">Each score is tied to evidence written in your resume. It cannot judge your full ability, portfolio or hiring chances.</p>
          </div>
          <ScoreRing value={total} label="FTI score" tone="ink" />
        </div>
        <details aria-label="How your score is made" className="group border-t px-4 py-2 sm:px-5">
          <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
            <span>How scoring works <span className="font-normal text-muted-foreground">· AI finds evidence; fixed rules turn it into numbers</span></span>
            <ArrowRight className="h-4 w-4 shrink-0 transition group-open:rotate-90" />
          </summary>
          <ol className="mt-3 grid gap-3 sm:grid-cols-3">
            {[
              ["1 · AI reads", "Quotes lines from your resume and rates how deep each one is. It never sets a score."],
              ["2 · Rubric scores", "Fixed rules turn those quotes and ratings into 0–100. The same evidence always gives the same score."],
              ["3 · You pick the benchmark", "Choose which skills count most for the job you want."],
            ].map(([title, description]) => (
              <li key={title} className="min-w-0 rounded-md border p-3">
                <p className="font-mono text-[11px] uppercase tracking-wider text-primary">{title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{description}</p>
              </li>
            ))}
          </ol>
          <p className="my-3 text-xs text-muted-foreground"><strong className="text-foreground">AI never sets a number.</strong> It finds and rates evidence; the rubric does all the arithmetic. Reading the same resume again can pick different lines, so a rescore may change your evidence — and your score.</p>
          <RubricChangelog className="border-t pt-1" />
        </details>
        <details className="group border-t">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 text-sm font-medium sm:px-5 [&::-webkit-details-marker]:hidden">
            <span>Benchmark <span className="font-normal text-muted-foreground">· Current level → Target role</span></span>
            <ArrowRight className="h-4 w-4 shrink-0 transition group-open:rotate-90" />
          </summary>
          <WeightLens
            level={level}
            onLevel={setLevel}
            detected={detected}
            basis={basis}
            aiRaised={aiAsked && emphasis["ai"] === "high"}
            readAs={`${c.years ? `${c.years} yrs` : "Experience not stated"}${c.role ? ` · ${c.role}` : ""}`}
            lens={lens}
            onLens={setLens}
            emphasis={emphasis}
            onEmphasis={setEmphasis}
            weights={weights}
            baseline={baseline}
            total={total}
          />
        </details>
        <section aria-label="Next step" className="flex flex-wrap items-center justify-between gap-3 border-t p-4 sm:px-5">
          <div>
            <h3 className="text-sm font-semibold">{weak.length ? `${weak.length} area${weak.length === 1 ? "" : "s"} have weak or missing evidence` : "No priority evidence gaps"}</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">{verified} of 8 areas have a verbatim line from your resume.</p>
          </div>
          <Button size="sm" className="max-w-full whitespace-normal" onClick={onFix ?? navigateQueue}>
            {fixLabel ?? (weak.length ? "Open the fix plan" : "Open the optional polish list")}<ArrowRight className="shrink-0" />
          </Button>
        </section>
      </Card>

      <section aria-label="Eight design dimensions" className="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-4">
        {GROUPS.flatMap((group) => group.ids)
          .map((id) => byId[id])
          .filter((d): d is NonNullable<typeof d> => !!d)
          .map((d) => {
            const status = band(d.score, d.quotes.length > 0);
            const showNext = !d.quotes[0] || d.score < 60;
            return (
              <Card key={d.id} className="flex min-w-0 flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">{GROUP_BY_ID.get(d.id)}</p>
                    <h3 className="mt-1 text-sm font-medium leading-snug">{d.name}</h3>
                  </div>
                  <p className="shrink-0 font-mono text-2xl font-semibold leading-none">{d.score}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${status.cls}`}>{status.label}</span>
                  <span className="text-[10px] text-muted-foreground">out of 100</span>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                  <div className={`h-full rounded-full ${status.bar}`} style={{ width: `${d.score}%` }} />
                </div>
                {d.quotes[0] ? (
                  <blockquote className="line-clamp-2 border-l-2 border-primary/50 pl-2.5 text-xs text-muted-foreground">“{d.quotes[0]}”</blockquote>
                ) : (
                  <p className="text-xs text-muted-foreground">No matching line found in your resume.</p>
                )}
                {d.reused.length > 0 && <p className="text-xs text-muted-foreground">A line here is already counted for another dimension, so it earns reduced credit. A separate example would raise this.</p>}
                {showNext && <p className="text-xs leading-relaxed text-muted-foreground"><strong className="font-medium text-foreground">Next:</strong> {d.tip}</p>}
                <details className="group mt-auto border-t pt-2 text-xs">
                  <summary className="flex min-h-8 cursor-pointer list-none items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
                    <ArrowRight className="h-3.5 w-3.5 transition group-open:rotate-90" />
                    Evidence & expectations
                  </summary>
                  <div className="space-y-3 pt-2 leading-relaxed">
                    {d.quotes.length > 0 && <div>
                      <p className="font-medium text-foreground">Resume evidence</p>
                      <ul className="mt-1 space-y-1.5">
                        {d.quotes.map((quote) => <li key={quote} className="border-l-2 border-primary/50 pl-2.5 text-muted-foreground">“{quote}”</li>)}
                      </ul>
                      <p className="mt-1 font-mono text-[9px] uppercase tracking-wider text-primary">Found by AI · scored by rubric</p>
                    </div>}
                    <p className="text-muted-foreground"><strong className="font-medium text-foreground">Weight:</strong> {d.weight}%<br /><strong className="font-medium text-foreground">Evidence we look for:</strong> {d.skills.join(" · ")}<br /><span className="text-[11px]">Examples that guide the reading, not a checklist — you don't need every one.</span></p>
                    <div className="rounded-md bg-secondary px-3 py-2">
                      <p className="font-medium text-secondary-foreground">Expected at {level}</p>
                      <p className="mt-1 text-secondary-foreground">{d.expectations[level]}</p>
                    </div>
                  </div>
                </details>
              </Card>
            );
          })}
      </section>
    </div>
  );
}
