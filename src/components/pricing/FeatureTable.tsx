import { Check, Minus } from "lucide-react";
import { FEATURE_ROWS, type FeatureCell } from "@/lib/features";
import { POWER_INR } from "@/lib/plans";
import { PriceTag } from "@/components/CurrencyToggle";

function Cell({ v, soon }: { v: FeatureCell; soon?: boolean }) {
  if (v === true) return <Check className="h-4 w-4 text-success" aria-label="Included" />;
  if (v === false) return <Minus className="h-4 w-4 text-muted-foreground/60" aria-label="Not included" />;
  return <span className={soon ? "text-xs text-muted-foreground" : "font-medium"}>{v}</span>;
}

/** Free vs paid comparison; `jobHuntInr` lets checkout show the live launch price. */
export function FeatureTable({ jobHuntInr, compact = false }: { jobHuntInr: number; compact?: boolean }) {
  const pad = compact ? "px-3 py-2" : "px-5 py-3";
  return (
    <div className="overflow-x-auto rounded-xl border bg-card">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="border-b text-left text-xs text-muted-foreground">
            <th className={`${pad} font-medium`}>What you get</th>
            <th className={`${pad} font-medium`}>Free</th>
            <th className={`${pad} font-medium text-primary`}>Job Hunt · <PriceTag inr={jobHuntInr} /></th>
            <th className={`${pad} font-medium text-primary`}>Power Searcher · <PriceTag inr={POWER_INR} /></th>
          </tr>
        </thead>
        <tbody>
          {FEATURE_ROWS.map((r) => (
            <tr key={r.label} className="border-b last:border-0">
              <td className={`${pad} ${r.soon ? "text-muted-foreground" : ""}`}>{r.label}</td>
              <td className={pad}><Cell v={r.free} /></td>
              <td className={pad}><Cell v={r.jobHunt} /></td>
              <td className={pad}><Cell v={r.power} soon={r.soon ?? false} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={`${pad} border-t text-xs text-muted-foreground`}>One-time payment · no auto-renewal · passes stack.</p>
    </div>
  );
}
