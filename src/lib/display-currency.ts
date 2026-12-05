import { PLANS } from "./plans";

/** Reference display only, not a live FX quote or a USD checkout price. */
const DISPLAY_INR_PER_USD = 83;
export function approximateUsd(inr: number) {
  return (Math.round((inr / DISPLAY_INR_PER_USD) * 10) / 10).toFixed(2);
}

export type DisplayCurrency = "INR" | "USD";

/** Choice order: explicit visitor choice, then edge country, then browser time zone. */
export function pickCurrency(opts: { saved?: string | null; country?: string | null; timeZone?: string | null }): DisplayCurrency {
  if (opts.saved === "INR" || opts.saved === "USD") return opts.saved;
  if (opts.country) return opts.country === "IN" ? "INR" : "USD";
  if (opts.timeZone) return /^Asia\/(Kolkata|Calcutta)$/.test(opts.timeZone) ? "INR" : "USD";
  return "INR";
}

/** Primary and secondary price labels; checkout always bills INR. */
export function priceLabels(inr: number, currency: DisplayCurrency) {
  const plan = PLANS.find((p) => p.inr === inr);
  const usd = plan ? String(plan.usd) : approximateUsd(inr);
  return currency === "USD"
    ? { primary: `$${usd}`, secondary: `USD reference · billed as ₹${inr} INR · your bank converts` }
    : { primary: `₹${inr}`, secondary: `$${usd} USD reference · checkout in INR` };
}
