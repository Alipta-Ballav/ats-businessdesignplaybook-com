import { Check, Minus } from "lucide-react";
import { useId, useState } from "react";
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
  const planId = useId();
  const [mobilePlan, setMobilePlan] = useState<"jobHunt" | "power">("jobHunt");
  const plans = [
    { id: "jobHunt" as const, label: `Job Hunt · ₹${jobHuntInr}` },
    { id: "power" as const, label: `Power Searcher · ₹${POWER_INR}` },
  ];
  return (
    <div className="rounded-xl border bg-card">
      <div className="sm:hidden">
        <div role="radiogroup" aria-label="Compare a paid plan" className="grid grid-cols-2 gap-1 border-b bg-muted/40 p-1">
          {plans.map((plan) => (
            <button
              key={plan.id}
              id={`${planId}-${plan.id}`}
              type="button"
              role="radio"
              aria-checked={mobilePlan === plan.id}
              tabIndex={mobilePlan === plan.id ? 0 : -1}
              onClick={() => setMobilePlan(plan.id)}
              onKeyDown={(event) => {
                if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                event.preventDefault();
                const next = mobilePlan === "jobHunt" ? "power" : "jobHunt";
                setMobilePlan(next);
                requestAnimationFrame(() => document.getElementById(`${planId}-${next}`)?.focus());
              }}
              className={`min-h-10 rounded-md px-2 py-2 text-xs font-medium ${mobilePlan === plan.id ? "bg-card text-foreground shadow-sheet" : "text-muted-foreground"}`}
            >
              {plan.label}
            </button>
          ))}
        </div>
        <div aria-live="polite" className="grid grid-cols-[minmax(0,1fr)_3rem_minmax(5.5rem,auto)] gap-2 border-b px-3 py-2 text-xs font-medium text-muted-foreground">
          <span>What you get</span>
          <span className="text-center">Free</span>
          <span className="text-right text-primary">{plans.find((p) => p.id === mobilePlan)?.label}</span>
        </div>
        <div className="divide-y">
          {FEATURE_ROWS.map((row) => (
            <div key={row.label} className="grid grid-cols-[minmax(0,1fr)_3rem_minmax(5.5rem,auto)] items-center gap-2 px-3 py-3 text-xs">
              <span className={`min-w-0 ${row.soon ? "text-muted-foreground" : ""}`}>{row.label}</span>
              <span className="flex justify-center"><Cell v={row.free} /></span>
              <span className="text-right"><Cell v={row[mobilePlan]} soon={row.soon ?? false} /></span>
            </div>
          ))}
        </div>
      </div>
      <div className="hidden overflow-x-auto sm:block">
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
      </div>
      <p className={`${pad} border-t text-xs text-muted-foreground`}>One-time payment · no auto-renewal · passes stack.</p>
    </div>
  );
}
