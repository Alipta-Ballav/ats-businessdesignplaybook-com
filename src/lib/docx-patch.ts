/**
 * Keeps an uploaded Word file's exact formatting: applied text changes are written
 * into the original document.xml instead of rebuilding the document. Same-tab memory only.
 */
import { getResumeSource, type UploadedDocument } from "./uploaded-document";
export { getResumeSource, setResumeSource } from "./uploaded-document";

const PARA = /<w:p(?:\s[^>]*)?>(?:(?!<w:p[\s>])[\s\S])*?<\/w:p>/g;
const WT = /<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g;
const decode = (s: string) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d))).replace(/&amp;/g, "&");
const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const stripMd = (s: string) => s.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*\s][^*]*)\*/g, "$1");
/** Text as written to Word: no bullet marker (Word numbering supplies it) and no markdown. */
const content = (s: string) => stripMd(s.trim().replace(/^(?:[-•*▪●–]|\d+[.)])\s+/, "")).trim();
const norm = (s: string) => content(s).replace(/\s+/g, " ").toLowerCase();
export const paraText = (p: string) => [...p.matchAll(WT)].map((m) => decode(m[1] ?? "")).join("");

/** Rewrites a paragraph's text, keeping leading runs (e.g. a bold "Label:") whose text still prefixes the new line. */
export function setParaText(p: string, text: string): string {
  const runs = [...p.matchAll(WT)];
  const before = paraText(p);
  if (before === text) return p;
  let prefix = 0, suffix = 0;
  while (prefix < before.length && prefix < text.length && before[prefix] === text[prefix]) prefix++;
  while (suffix < before.length - prefix && suffix < text.length - prefix && before[before.length - 1 - suffix] === text[text.length - 1 - suffix]) suffix++;
  if (prefix === before.length && runs.length) {
    const plainRun = p.replace(/<w:hyperlink\b[\s\S]*?<\/w:hyperlink>/g, "").match(/<w:r[ >][\s\S]*?<\/w:r>/)?.[0];
    const rPr = plainRun?.match(/<w:rPr>[\s\S]*?<\/w:rPr>/)?.[0]?.replace(/<w:b\/>|<w:b w:val="[^"]*"\/>/g, "") ?? "";
    return p.replace(/<\/w:p>$/, `<w:r>${rPr}<w:t xml:space="preserve">${escape(text.slice(prefix))}</w:t></w:r></w:p>`);
  }
  let offset = 0, inserted = false;
  const end = before.length - suffix;
  return p.replace(WT, (whole, encoded: string) => {
    const value = decode(encoded);
    const start = offset;
    offset += value.length;
    if (offset <= prefix || start > end || (start === end && (end !== prefix || inserted))) return whole;
    let replacement = value.slice(0, Math.max(0, prefix - start));
    if (!inserted) { replacement += text.slice(prefix, text.length - suffix); inserted = true; }
    replacement += value.slice(Math.max(0, end - start));
    return `<w:t xml:space="preserve">${escape(replacement)}</w:t>`;
  });
}

type Op = { kind: "keep"; o: number } | { kind: "del"; o: number } | { kind: "add"; text: string };
function diff(a: string[], b: string[]): Op[] {
  const A = a.map(norm), B = b.map(norm);
  const L = Array.from({ length: A.length + 1 }, () => new Array<number>(B.length + 1).fill(0));
  for (let i = A.length - 1; i >= 0; i--)
    for (let j = B.length - 1; j >= 0; j--)
      L[i]![j] = A[i] === B[j] ? L[i + 1]![j + 1]! + 1 : Math.max(L[i + 1]![j]!, L[i]![j + 1]!);
  const ops: Op[] = [];
  let i = 0, j = 0;
  while (i < A.length || j < B.length) {
    if (i < A.length && j < B.length && A[i] === B[j]) { ops.push({ kind: "keep", o: i }); i++; j++; }
    // Deletions first, so a changed line pairs with its replacement and is edited in place.
    else if (i < A.length && (j >= B.length || L[i + 1]![j]! >= L[i]![j + 1]!)) { ops.push({ kind: "del", o: i }); i++; }
    else { ops.push({ kind: "add", text: b[j]! }); j++; }
  }
  // Pair every consecutive changed line, not just the last deletion with the first addition.
  const paired: Op[] = [];
  for (let x = 0; x < ops.length;) {
    const op = ops[x];
    if (!op) break;
    if (op.kind === "keep") { paired.push(op); x++; continue; }
    const removed: Op[] = [], added: Op[] = [];
    while (x < ops.length && ops[x]?.kind !== "keep") {
      const edit = ops[x];
      if (edit?.kind === "del") removed.push(edit);
      if (edit?.kind === "add") added.push(edit);
      x++;
    }
    for (let n = 0; n < Math.max(removed.length, added.length); n++) {
      const deletion = removed[n], addition = added[n];
      if (deletion) paired.push(deletion);
      if (addition) paired.push(addition);
    }
  }
  return paired;
}

export type DocumentLineAnchor = {
  line: number;
  text: string;
  paragraph: number | null;
  part: "word/document.xml";
};

const nonEmptyLines = (s: string) => s.split("\n").filter((line) => norm(line));

/** Stable upload-time anchors used to refuse ambiguous edits instead of guessing from flattened HTML. */
export function documentLineManifest(xml: string, originalText: string): DocumentLineAnchor[] {
  const orig = nonEmptyLines(originalText);
  const paras = [...xml.matchAll(PARA)].map((m) => ({ start: m.index!, xml: m[0] }));
  const used = new Set<number>();
  let k = 0;
  return orig.map((text, line) => {
    const n = norm(text);
    let hit = -1;
    for (let i = k; i < paras.length; i++) {
      if (!used.has(i) && norm(paraText(paras[i]!.xml)) === n) {
        hit = i;
        break;
      }
    }
    if (hit < 0) {
      for (let i = 0; i < k; i++) {
        if (!used.has(i) && norm(paraText(paras[i]!.xml)) === n) {
          hit = i;
          break;
        }
      }
    }
    if (hit >= 0) {
      used.add(hit);
      k = hit + 1;
    }
    return {
      line,
      text,
      paragraph: hit >= 0 ? hit : null,
      part: "word/document.xml",
    };
  });
}

/** Returns patched document.xml, or null when the text can't be matched safely to the file's paragraphs. */
export function patchDocumentXml(xml: string, originalText: string, draft: string): string | null {
  const orig = nonEmptyLines(originalText), next = nonEmptyLines(draft);
  const paras = [...xml.matchAll(PARA)].map((m) => ({ start: m.index!, xml: m[0] }));
  // Map each original line to its paragraph. Lines the file stores elsewhere (tables, text
  // boxes, headers, line breaks) stay unmapped: they are left untouched, and only a line
  // that actually changes must be found, so one odd paragraph no longer blocks the download.
  const at = documentLineManifest(xml, originalText).map((anchor) => anchor.paragraph ?? -1);
  const out = paras.map((p) => p.xml);
  const after = new Map<number, string[]>(); // paragraph index -> inserted paragraphs after it
  const ops = diff(orig, next);
  let last = -1; // last original line seen
  for (let x = 0; x < ops.length; x++) {
    const op = ops[x]!;
    if (op.kind === "keep") { last = op.o; continue; }
    if (op.kind === "del") {
      if (at[op.o]! < 0) return null; // a changed line we can't locate: refuse rather than guess
      const nxt = ops[x + 1];
      if (nxt?.kind === "add") { out[at[op.o]!] = setParaText(paras[at[op.o]!]!.xml, content(nxt.text)); x++; }
      else out[at[op.o]!] = "";
      last = op.o;
      continue;
    }
    // Pure insertion: copy the neighbouring paragraph's formatting (bullet, font, spacing).
    let prev = last;
    while (prev >= 0 && at[prev]! < 0) prev--;
    const ref = prev >= 0 ? at[prev]! : at.find((a) => a >= 0);
    if (ref === undefined || ref < 0) return null;
    last = prev;
    const model = /^\s*(?:[-•*▪●–]|\d+[.)])\s+/.test(op.text)
      ? paras[(last >= 0 ? [...orig.keys()].slice(0, last + 1).reverse().map((o) => at[o]!).find((p) => p >= 0 && /<w:numPr>/.test(paras[p]!.xml)) : undefined) ?? ref]!.xml
      : paras[ref]!.xml;
    const clean = model.replace(/<w:hyperlink\b[^>]*>([\s\S]*?)<\/w:hyperlink>/g, "$1");
    const key = last >= 0 ? ref : -1;
    after.set(key, [...(after.get(key) ?? []), setParaText(clean, content(op.text))]);
  }
  let res = "", pos = 0;
  if (after.has(-1) && paras[0]) { res += xml.slice(0, paras[0].start) + after.get(-1)!.join(""); pos = paras[0].start; }
  paras.forEach((p, i) => {
    res += xml.slice(pos, p.start) + out[i] + (after.get(i)?.join("") ?? "");
    pos = p.start + p.xml.length;
  });
  return res + xml.slice(pos);
}

/** Builds a .docx from the uploaded file with the draft's text changes; null when not possible. */
export async function patchedDocx(draft: string, source: UploadedDocument | null = getResumeSource()): Promise<Blob | null> {
  if (!source || source.kind === "pdf") return null;
  if (draft === source.text) return new Blob([source.buf.slice(0)], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  const { default: JSZip } = await import("jszip");
  const zip = await JSZip.loadAsync(source.buf.slice(0));
  const file = zip.file("word/document.xml");
  if (!file) return null;
  const xml = patchDocumentXml(await file.async("string"), source.text, draft);
  if (xml === null) return null;
  zip.file("word/document.xml", xml);
  return zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
}
