import { useRef, useState } from "react";
import { CheckCircle2, FileText, Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PrivacySeal } from "@/components/trust/Trust";
import { extractDocxStyle, htmlToResumeText, setResumeStyle } from "@/lib/resume-style";
import { setResumeSource } from "@/lib/docx-patch";
import { rememberDocument } from "@/lib/uploaded-document";
import { linksFromHtml, setResumeLinks, type ResumeLinks } from "@/lib/resume-links";
import { classifyImages, extractDocxImages, extractPdfImages, setResumeImages } from "@/lib/resume-images";
const input = "w-full rounded-md border bg-background px-3 py-2 text-sm";

async function readFile(f: File): Promise<string> {
  const name = f.name.toLowerCase();
  if (name.endsWith(".pdf")) {
    const pdfjs = await import("pdfjs-dist");
    const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
    const doc = await pdfjs.getDocument({ data: await f.arrayBuffer() }).promise;
    const pages: string[] = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const tc = await (await doc.getPage(i)).getTextContent();
      let line = "";
      const lines: string[] = [];
      for (const it of tc.items as { str?: string; hasEOL?: boolean }[]) {
        line += it.str ?? "";
        if (it.hasEOL) {
          lines.push(line);
          line = "";
        }
      }
      if (line) lines.push(line);
      pages.push(lines.join("\n"));
    }
    extractPdfImages(pdfjs, doc)
      .then((r) => setResumeImages(classifyImages(r)))
      .catch(() => setResumeImages(null));
    const found: ResumeLinks = {};
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const [notes, tc] = await Promise.all([page.getAnnotations(), page.getTextContent()]);
      for (const a of notes as { subtype?: string; url?: string; rect?: number[] }[]) {
        if (a.subtype !== "Link" || !a.url || !a.rect) continue;
        const [x1 = 0, y1 = 0, x2 = 0, y2 = 0] = a.rect;
        const label = (tc.items as { str?: string; transform?: number[] }[])
          .filter((it) => { const tx = it.transform?.[4] ?? -1, ty = it.transform?.[5] ?? -1; return tx >= x1 - 2 && tx <= x2 && ty >= y1 - 4 && ty <= y2 + 2; })
          .map((it) => it.str ?? "").join("").trim();
        if (label) found[label] = a.url;
      }
    }
    setResumeLinks(found);
    setResumeStyle(null);
    return pages.join("\n\n");
  }
  if (name.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const buf = await f.arrayBuffer();
    extractDocxImages(buf.slice(0))
      .then((r) => setResumeImages(classifyImages(r)))
      .catch(() => setResumeImages(null));
    extractDocxStyle(buf.slice(0)).then(setResumeStyle).catch(() => setResumeStyle(null));
    const html = (await mammoth.convertToHtml({ arrayBuffer: buf.slice(0) })).value;
    setResumeLinks(linksFromHtml(html));
    const text = htmlToResumeText(html);
    return text.trim() ? text : (await mammoth.extractRawText({ arrayBuffer: buf })).value;
  }
  if (name.endsWith(".doc"))
    throw new Error("Old .doc files aren't supported. Save as .docx or PDF.");
  setResumeLinks(null);
  setResumeStyle(null);
  return f.text();
}

export function ResumeInput({
  value,
  onChange,
  compact = false,
}: {
  value: string;
  onChange: (v: string) => void;
  compact?: boolean;
}) {
  const [file, setFile] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [paste, setPaste] = useState(false);
  const [dragging, setDragging] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  const load = async (f: File) => {
    setResumeImages(null);
    setResumeSource(null);
    setBusy(true);
    setErr("");
    try {
      const t = (await readFile(f)).replace(/\n{3,}/g, "\n\n").trim();
      if (t.length < 50)
        throw new Error(
          "We couldn't find text in that file. It may be a scanned image — try exporting a text PDF.",
        );
      if (/\.(docx|pdf)$/i.test(f.name)) await rememberDocument({ buf: await f.arrayBuffer(), text: t, name: f.name, kind: f.name.toLowerCase().endsWith(".pdf") ? "pdf" : "docx" });
      onChange(t);
      setFile(f.name);
      setPaste(false);
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Couldn't read that file.");
    } finally {
      setBusy(false);
    }
  };
  const fileInput = (
    <input
      ref={picker}
      aria-label="Upload resume file"
      type="file"
      accept=".pdf,.docx,.txt,.md"
      className="hidden"
      onChange={(e) => {
        const f = e.target.files?.[0];
        e.target.value = "";
        if (f) void load(f);
      }}
    />
  );
  if (compact)
    return (
      <div className="space-y-2 text-sm">
        {fileInput}
        {paste ? (
          <textarea
            aria-label="Resume text"
            className={`${input} h-24 resize-none leading-relaxed focus:outline-none focus:ring-1 focus:ring-ring sm:h-32`}
            value={value}
            onChange={(e) => {
              onChange(e.target.value);
              setFile(null);
            }}
            placeholder="Paste your full resume here…"
          />
        ) : (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              if (!busy) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const f = e.dataTransfer.files[0];
              if (f && !busy) void load(f);
            }}
            className={`flex h-24 flex-col items-center justify-center gap-1 rounded-lg border border-dashed px-4 text-center transition-colors sm:h-32 sm:gap-2 ${dragging ? "border-primary bg-accent" : value ? "border-success/40 bg-success/5" : "border-input bg-muted/30"}`}
          >
            {busy ? (
              <>
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <p className="text-sm font-medium">Reading your resume…</p>
              </>
            ) : value ? (
              <>
                <CheckCircle2 className="h-6 w-6 text-success" />
                <p
                  className="w-full truncate text-sm font-medium"
                  title={file ?? "Resume text entered"}
                >
                  {file ?? "Resume text entered"}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                  <span className="text-xs text-muted-foreground">
                    {words} words · {file ? "from your file" : "typed or pasted"}
                  </span>
                  {file ? (
                    <Button size="sm" variant="ghost" onClick={() => picker.current?.click()}>
                      Replace file
                    </Button>
                  ) : (
                    <Button size="sm" variant="ghost" onClick={() => setPaste(true)}>
                      Edit text
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-muted-foreground"
                    onClick={() => {
                      onChange("");
                      setFile(null);
                      setPaste(false);
                      setErr("");
                    }}
                  >
                    {file ? "Remove" : "Clear"}
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Upload className="h-5 w-5 text-primary" />
                <Button variant="ghost" size="sm" onClick={() => picker.current?.click()}>
                  Choose a file or drop it here
                </Button>
                <p className="text-xs text-muted-foreground">Text-based PDF, Word (.docx) or plain text · image-only scans cannot be read</p>
              </>
            )}
          </div>
        )}
        <div className="flex min-h-8 items-center justify-between gap-2">
          <Button
            size="sm"
            variant="link"
            className="h-7 px-0 text-xs"
            disabled={busy}
            onClick={() => setPaste(!paste)}
          >
            <FileText />
            {paste ? "Done editing" : "Or paste resume text instead"}
          </Button>
          {paste && <span className="text-xs text-muted-foreground">{words} words</span>}
        </div>
        {err && (
          <p role="alert" className="text-xs text-destructive">
            {err}
          </p>
        )}
        <PrivacySeal />
      </div>
    );
  return (
    <div className="space-y-2 text-sm">
      <div className="flex items-center justify-between">
        <span>Resume</span>
        {fileInput}
        <Button size="sm" variant="outline" disabled={busy} onClick={() => picker.current?.click()}>
          {busy ? "Reading…" : "Upload PDF or Word"}
        </Button>
      </div>
      {value && (
        <p className="text-xs text-muted-foreground">
          {file ? (
            <>
              Loaded <span className="font-medium text-foreground">{file}</span>
            </>
          ) : (
            <span className="font-medium text-foreground">Resume text entered</span>
          )}{" "}
          · {words} words. Review the text below before checking.
        </p>
      )}
      {err && <p className="text-xs text-destructive">{err}</p>}
      <textarea
        rows={12}
        className={input}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Upload a PDF/Word file or paste your full resume here…"
      />
      <PrivacySeal />
    </div>
  );
}
