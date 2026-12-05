import { describe, expect, it } from "vitest";
import { clearLocalResumeData } from "./sign-out-cleanup";
import { loadGuestScan, saveGuestScan } from "./guest-scan";

describe("sign-out cleanup", () => {
  it("removes the saved resume check from this browser", async () => {
    saveGuestScan({ resume: "x", jobId: null, jobTitle: "t", jobDescription: "", createdAt: new Date().toISOString(), evidence: { requirements: [] } as never });
    sessionStorage.setItem("ft-editor-handoff", "{}");
    sessionStorage.setItem("ft-extract-cache", "[]");
    await clearLocalResumeData();
    expect(loadGuestScan()).toBeNull();
    expect(sessionStorage.getItem("ft-editor-handoff")).toBeNull();
    expect(sessionStorage.getItem("ft-extract-cache")).toBeNull();
  });
});
