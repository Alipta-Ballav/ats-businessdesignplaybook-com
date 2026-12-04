import { ArrowRight, CheckCircle2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useQueueNavigation } from "@/components/ReportTabs";
import { futureTalentIndex, inferLevel, type Candidate } from "@/lib/scoring";
import { GAP_BELOW } from "@/lib/fixer";

/** Score-first summary for an anxious first look: one number, one verdict, top 3 gaps, one action. */
export function QuickVerdict({ c, risks }: { c: Pick<Candidate, "competencies"> & Partial<Pick<Candidate, "years" | "role">>; risks: number }) {
  const go = useQueueNavigation();
  const { total, dims } = futureTalentIndex(c, inferLevel(c.years ?? 0, c.role ?? ""));
  const gaps = dims
    .filter((d) => d.score < GAP_BELOW)
    .sort((a, b) => b.weight * (GAP_BELOW - b.score) - a.weight * (GAP_BELOW - a.score))
    .slice(0, 3);
  const verdict = gaps.length === 0
    ? "Strong evidence across all 8 dimensions. Polish is optional."
    : `${gaps.length === 3 ? "Fix these 3 gaps first" : `Fix ${gaps.length === 1 ? "this gap" : "these gaps"} first`} — they hold your score back the most.`;
  return (
    <Card className="grid gap-6 p-6 md:grid-cols-[auto_minmax(0,1fr)] md:items-center">
      <div className="text-center md:border-r md:pr-8">
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Your score</p>
        <p className="font-mono text-6xl font-semibold tabular-nums">{Math.round(total)}</p>
        <p className="text-xs text-muted-foreground">out of 100 · free check</p>
      </div>
      <div className="min-w-0 space-y-4">
        <p className="text-lg font-medium">{verdict}</p>
        {gaps.length > 0 && (
          <ol className="space-y-2">
            {gaps.map((d, i) => {
              const critical = d.quotes.length === 0;
              return (
                <li key={d.id} className={`flex items-center gap-3 rounded-md border-l-4 bg-muted/40 px-3 py-2 text-sm ${critical ? "border-l-destructive" : "border-l-warning"}`}>
                  <span className="font-mono text-xs text-muted-foreground">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{d.name}</span>
                  <span className={`shrink-0 text-xs ${critical ? "text-destructive" : "text-warning"}`}>{critical ? "No evidence" : "Needs depth"}</span>
                </li>
              );
            })}
          </ol>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={go}>{gaps.length ? "Fix my top gaps" : "Polish my resume"} <ArrowRight /></Button>
          <span className={`flex items-center gap-1.5 text-xs ${risks ? "text-warning" : "text-success"}`}>
            {risks ? <AlertTriangle className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
            {risks ? `Readability: ${risks} issue${risks > 1 ? "s" : ""} for hiring software` : "Readability: hiring software can read it"}
          </span>
        </div>
      </div>
    </Card>
  );
}
