/** Indicative display only, not a live FX quote or a USD checkout price. */
const DISPLAY_INR_PER_USD = 83;
export function approximateUsd(inr: number) {
  return (Math.round((inr / DISPLAY_INR_PER_USD) * 10) / 10).toFixed(2);
}
