import { useDisplayCurrency } from "@/hooks/use-display-currency";
import { priceLabels, type DisplayCurrency } from "@/lib/display-currency";

const OPTIONS: { id: DisplayCurrency; label: string }[] = [
  { id: "INR", label: "₹ INR" },
  { id: "USD", label: "$ USD" },
];

export function CurrencyToggle() {
  const { currency, choose } = useDisplayCurrency();
  return (
    <div role="radiogroup" aria-label="Show prices in" className="inline-flex rounded-md border bg-card p-0.5">
      {OPTIONS.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={currency === o.id}
          onClick={() => choose(o.id)}
          className={`h-9 rounded px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring ${currency === o.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Price shown in the visitor's display currency, with the INR billing note. */
export function PriceTag({ inr, className, strikeInr }: { inr: number; className?: string; strikeInr?: number }) {
  const { currency } = useDisplayCurrency();
  const l = priceLabels(inr, currency);
  const strike = strikeInr === undefined ? null : priceLabels(strikeInr, currency).primary;
  return (
    <>
      <span className={className}>{l.primary}</span>
      {strike && <span className="ml-1 text-lg text-muted-foreground line-through">{strike}</span>}
      <span className="sr-only"> ({l.secondary})</span>
    </>
  );
}

export function PriceNote({ inr }: { inr: number }) {
  const { currency } = useDisplayCurrency();
  return <span aria-hidden>{priceLabels(inr, currency).secondary}</span>;
}
