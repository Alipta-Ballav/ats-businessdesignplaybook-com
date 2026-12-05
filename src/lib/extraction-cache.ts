import type { Extracted } from "./evidence";

// Tab-scoped like the guest scan: closing the tab, signing out or clearing local data discards it.
const KEY = "ft-extract-cache";
const MAX_ENTRIES = 5;
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
type Entry = { key: string; evidence: Extracted };

/** Stable key for an exact resume text; line endings and outer whitespace are ignored. */
export async function extractionKey(resume: string): Promise<string> {
  const bytes = new TextEncoder().encode(resume.replace(/\r\n/g, "\n").trim());
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

const read = (store: Store): Entry[] => {
  try {
    const parsed = JSON.parse(store.getItem(KEY) ?? "[]") as Entry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

/** The evidence already read from this exact resume in this tab, so re-checking it cannot change the score. */
export function cachedExtraction(key: string, store: Store = sessionStorage): Extracted | null {
  return read(store).find((e) => e.key === key)?.evidence ?? null;
}

export function rememberExtraction(
  key: string,
  evidence: Extracted,
  store: Store = sessionStorage,
) {
  try {
    const rest = read(store).filter((e) => e.key !== key);
    store.setItem(KEY, JSON.stringify([...rest, { key, evidence }].slice(-MAX_ENTRIES)));
  } catch {
    /* storage full or blocked: the check still works, just without reuse */
  }
}

export const clearExtractionCache = (store: Store = sessionStorage) => store.removeItem(KEY);
