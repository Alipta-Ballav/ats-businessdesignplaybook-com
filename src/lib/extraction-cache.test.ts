import { describe, expect, it } from "vitest";
import {
  cachedExtraction,
  clearExtractionCache,
  extractionKey,
  rememberExtraction,
} from "./extraction-cache";
import type { Extracted } from "./evidence";

const memory = () => {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
};
const ev = (name: string) =>
  ({ name, competencies: {}, requirements: [], mandatory: {} }) as unknown as Extracted;

describe("extraction cache", () => {
  it("keys an exact resume regardless of line endings and outer whitespace", async () => {
    expect(await extractionKey("Jane\r\nDesigner\n")).toBe(await extractionKey("  Jane\nDesigner"));
    expect(await extractionKey("Jane\nDesigner")).not.toBe(await extractionKey("Jane\nDesigner."));
  });
  it("returns the same evidence for the same resume and nothing for a changed one", async () => {
    const store = memory();
    const key = await extractionKey("resume A");
    expect(cachedExtraction(key, store)).toBeNull();
    rememberExtraction(key, ev("A"), store);
    expect(cachedExtraction(key, store)?.name).toBe("A");
    expect(cachedExtraction(await extractionKey("resume A edited"), store)).toBeNull();
  });
  it("keeps only the five most recent resumes and can be cleared", () => {
    const store = memory();
    for (let i = 0; i < 7; i++) rememberExtraction(`k${i}`, ev(`n${i}`), store);
    expect(cachedExtraction("k0", store)).toBeNull();
    expect(cachedExtraction("k6", store)?.name).toBe("n6");
    clearExtractionCache(store);
    expect(cachedExtraction("k6", store)).toBeNull();
  });
});
