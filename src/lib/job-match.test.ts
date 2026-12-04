import { describe, it, expect } from "vitest";
import { passMatchesLeft } from "./plans";

describe("job-description matches per pass", () => {
  it("Job Hunt Pass (₹99) includes 2", () => {
    expect(passMatchesLeft(0, ["job_hunt_30"])).toBe(2);
    expect(passMatchesLeft(2, ["job_hunt_30"])).toBe(0);
  });
  it("Power Searcher Pass (₹299) includes 5", () => {
    expect(passMatchesLeft(0, ["power_60"])).toBe(5);
    expect(passMatchesLeft(5, ["power_60"])).toBe(0);
  });
  it("no pass means no matches", () => expect(passMatchesLeft(0, [])).toBe(0));
});
