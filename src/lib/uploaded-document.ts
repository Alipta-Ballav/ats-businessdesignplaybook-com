/** Original upload only: per-tab, expiring recovery; never stores edited drafts. */
export type UploadedDocument = {
  buf: ArrayBuffer;
  text: string;
  name: string;
  kind?: "docx" | "pdf";
};
type CachedDocument = UploadedDocument & { expiresAt: number };
const TTL = 24 * 60 * 60 * 1000;
const TAB_KEY = "ft-document-tab";
let current: UploadedDocument | null = null;
const documents = new Map<string, UploadedDocument>();
export const getResumeSource = () => (current?.kind === "pdf" ? null : current);
function tabId() {
  let id = sessionStorage.getItem(TAB_KEY);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(TAB_KEY, id);
  }
  return id;
}
function openCache(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("ft-uploaded-documents", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("uploads");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function key(text: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return `${tabId()}:${Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("")}`;
}
export async function rememberDocument(next: UploadedDocument) {
  current = next;
  documents.set(next.text, next);
  try {
    const id = await key(next.text);
    const db = await openCache();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("uploads", "readwrite");
      const store = tx.objectStore("uploads");
      const cursor = store.openCursor();
      cursor.onsuccess = () => {
        const entry = cursor.result;
        if (!entry) return;
        const value = entry.value as CachedDocument;
        if (value.expiresAt <= Date.now()) entry.delete();
        entry.continue();
      };
      store.put({ ...next, expiresAt: Date.now() + TTL } satisfies CachedDocument, id);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    /* Storage unavailable: original remains usable in memory. */
  }
}
export function setResumeSource(next: UploadedDocument | null) {
  current = next;
  if (next) void rememberDocument(next);
}
export async function findUploadedDocument(original: string): Promise<UploadedDocument | null> {
  const memory = documents.get(original);
  if (memory) {
    current = memory;
    return memory;
  }
  try {
    const id = await key(original);
    const db = await openCache();
    const row = await new Promise<CachedDocument | undefined>((resolve, reject) => {
      const tx = db.transaction("uploads", "readonly");
      const request = tx.objectStore("uploads").get(id);
      request.onsuccess = () => resolve(request.result as CachedDocument | undefined);
      request.onerror = () => reject(request.error);
      tx.oncomplete = () => db.close();
    });
    if (!row || row.expiresAt <= Date.now() || row.text !== original) return null;
    current = row;
    documents.set(original, row);
    return row;
  } catch {
    return null;
  }
}
/** Sign-out: drop in-memory and cached original uploads so the next person sees nothing. */
export async function forgetUploadedDocuments() {
  current = null;
  documents.clear();
  try {
    const db = await openCache();
    await new Promise<void>((resolve) => {
      const tx = db.transaction("uploads", "readwrite");
      tx.objectStore("uploads").clear();
      tx.oncomplete = tx.onerror = () => { db.close(); resolve(); };
    });
  } catch { /* storage unavailable */ }
}
