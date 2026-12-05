import { expect, it } from "vitest";
import { approximateUsd, pickCurrency, priceLabels } from "./display-currency";
it("shows ₹99 as approximately $1.20", () => { expect(approximateUsd(99)).toBe("1.20"); });
it("shows ₹299 as approximately $3.60", () => { expect(approximateUsd(299)).toBe("3.60"); });
it("updates the estimate when the launch price becomes ₹149", () => { expect(approximateUsd(149)).toBe("1.80"); });it("a saved choice wins over location", () => { expect(pickCurrency({ saved: "INR", country: "US" })).toBe("INR"); });
it("Indian visitors see INR, others USD", () => { expect(pickCurrency({ country: "IN" })).toBe("INR"); expect(pickCurrency({ country: "GB" })).toBe("USD"); });
it("falls back to time zone when country is unknown", () => { expect(pickCurrency({ timeZone: "Asia/Kolkata" })).toBe("INR"); expect(pickCurrency({ timeZone: "America/New_York" })).toBe("USD"); });
it("USD display still states the INR charge", () => { expect(priceLabels(299, "USD")).toEqual({ primary: "$3.60", secondary: "USD reference · billed as ₹299 INR · your bank converts" }); });

it("Job Hunt shows $1 but bills ₹49", () => {
  expect(priceLabels(49, "USD").primary).toBe("$1");
  expect(priceLabels(49, "USD").secondary).toContain("billed as ₹49 INR");
});
it("Power shows $2 but bills ₹199", () => {
  expect(priceLabels(199, "USD").primary).toBe("$2");
  expect(priceLabels(199, "USD").secondary).toContain("billed as ₹199 INR");
});
