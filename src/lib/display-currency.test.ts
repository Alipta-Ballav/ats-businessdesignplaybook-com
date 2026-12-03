import { expect, it } from "vitest";
import { approximateUsd } from "./display-currency";
it("shows ₹99 as approximately $1.20", () => { expect(approximateUsd(99)).toBe("1.20"); });
it("shows ₹299 as approximately $3.60", () => { expect(approximateUsd(299)).toBe("3.60"); });
it("updates the estimate when the launch price becomes ₹149", () => { expect(approximateUsd(149)).toBe("1.80"); });