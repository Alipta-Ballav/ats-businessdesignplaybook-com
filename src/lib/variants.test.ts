import { describe, it, expect } from "vitest";
import { canCreateVariant, hasPowerAccess, POWER_VARIANTS, POWER_RESUMES } from "./plans";
const paid = "2026-11-01T00:00:00Z";
const t = Date.parse(paid) + 864e5;
describe("Multi-resume workspace gating", () => {
  it("lets everyone save one master resume", () => expect(canCreateVariant(false, 0)).toBe(true));
  it("blocks a second resume without Power Searcher", () => expect(canCreateVariant(false, 1)).toBe(false));
  it("allows one master plus exactly three variants with Power Searcher", () => {
    expect(POWER_VARIANTS).toBe(3);
    expect(POWER_RESUMES).toBe(4);
    expect(canCreateVariant(true, 0)).toBe(true);
    expect(canCreateVariant(true, 1)).toBe(true);
    expect(canCreateVariant(true, 2)).toBe(true);
    expect(canCreateVariant(true, 3)).toBe(true);
    expect(canCreateVariant(true, 4)).toBe(false);
    expect(canCreateVariant(true, 7)).toBe(false);
  });
  it("stops creating variants exactly when the Power pass expires", () => {
    const payments = [{ plan: "power_60", amount: 29900, status: "completed", paid_at: paid }];
    const expiry = Date.parse(paid) + 60 * 864e5;
    expect(canCreateVariant(hasPowerAccess(payments, expiry - 1), 1)).toBe(true);
    expect(canCreateVariant(hasPowerAccess(payments, expiry), 1)).toBe(false);
  });
  it("does not multiply resume capacity for stacked Power passes", () => {
    const payment = { plan: "power_60", amount: 29900, status: "completed", paid_at: paid };
    expect(canCreateVariant(hasPowerAccess([payment, payment], t), 4)).toBe(false);
  });
  it("does not treat a ₹99 Job Hunt Pass as Power access", () =>
    expect(hasPowerAccess([{ plan: "job_hunt_30", amount: 9900, status: "completed", paid_at: paid }], t)).toBe(false));
  it("grants access with an active ₹299 pass", () =>
    expect(hasPowerAccess([{ plan: "power_60", amount: 29900, status: "completed", paid_at: paid }], t)).toBe(true));
});

it("₹199 Power unlocks exactly three variants beside the master", () => {
  const power = hasPowerAccess([{ plan: "power_60", amount: 19900, status: "completed", paid_at: paid }], t);
  expect(power).toBe(true);
  expect(canCreateVariant(power, 3)).toBe(true);
  expect(canCreateVariant(power, 4)).toBe(false);
});
