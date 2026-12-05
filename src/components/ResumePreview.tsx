import type React from "react";
import { useEffect, useRef, useState } from "react";
import { BULLET, inlineRuns, resumeBlocks, RESUME_PAGE, saveBase64 } from "@/lib/export-docx";
import { Button } from "@/components/ui/button";
import { UploadedDocumentPreview } from "@/components/UploadedDocumentPreview";
import { linkSegments, useResumeLinks } from "@/lib/resume-links";
import { RESUME_FONTS, fontCss, setResumeFont, useResumeFont } from "@/lib/resume-font";
import { findUploadedDocument, type UploadedDocument } from "@/lib/uploaded-document";
import { Download, FileCheck2 } from "lucide-react";

const Linked = ({ text }: { text: string }) => {
  const links = useResumeLinks();
  return (
    <>
      {linkSegments(text, links).map((seg, k) =>
        seg.url ? (
          <a
            key={k}
            href={seg.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-document-link underline underline-offset-2"
          >
            {seg.text}
          </a>
        ) : (
          <span key={k}>{seg.text}</span>
        ),
      )}
    </>
  );
};
const Rich = ({ t }: { t: string }) => (
  <>
    {inlineRuns(t).map((r, k) =>
      r.bold ? (
        <b key={k}><Linked text={r.text} /></b>
      ) : r.italic ? (
        <i key={k}><Linked text={r.text} /></i>
      ) : (
        <Linked key={k} text={r.text} />
      ),
    )}
  </>
);
const plain = (t: string) =>
  inlineRuns(t)
    .map((r) => r.text)
    .join("");
import { diffLines } from "@/lib/editor";
import {
  HEADSHOT_BOX,
  VISUAL_BOX,
  fitBox,
  hasImages,
  toggleResumeImages,
  useResumeImages,
  type ResumeImage,
} from "@/lib/resume-images";

const Pic = ({ img, w, h }: { img: ResumeImage; w: number; h: number }) => {
  const f = fitBox(img.w, img.h, w, h);
  return <img src={img.src} alt="" width={f.w} height={f.h} style={{ width: f.w, height: f.h }} />;
};

const PAGE_H = Math.round(RESUME_PAGE.height / 15); // A4 at 96dpi

/** Live, print-like single-column render of the resume (same rules as the Word export). Changed lines are highlighted on screen only. */
function TextResumePreview({
  original,
  draft,
  withImages = false,
  focus,
  targets = [],
  onPick,
}: {
  original: string;
  draft: string;
  withImages?: boolean;
  /** Resume line to spotlight (the recommendation currently open). */
  focus?: string | undefined;
  /** Lines that have a recommendation; clicking one calls onPick with it. */
  targets?: string[];
  onPick?: (line: string) => void;
}) {
  const norm = (x: string) => plain(x.trim()).replace(BULLET, "").trim();
  const match = (t: string, o: string) => {
    const a = norm(t);
    const b = norm(o);
    return !!a && !!b && (a === b || a.includes(b) || b.includes(a));
  };
  const imgs = useResumeImages();
  const font = useResumeFont();
  const showToggle = withImages && hasImages(imgs);
  const on = showToggle && imgs.on;
  const lines = diffLines(original, draft);
  const blocks = resumeBlocks(draft);
  const changed = lines.filter((l) => l.changed).length;
  const box = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const last = useRef(draft);
  const [fit, setFit] = useState(1);
  const [zoom, setZoom] = useState(100);
  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const resize = () =>
      setFit(Math.min(1, Math.max(1, el.clientWidth - 32) / (RESUME_PAGE.width / 15)));
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const prev = last.current.split("\n");
    last.current = draft;
    const idx = draft.split("\n").findIndex((l, i) => l !== prev[i]);
    if (idx >= 0)
      box.current
        ?.querySelector(`[data-lines~="${idx}"]`)
        ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [draft]);
  useEffect(() => {
    if (focus)
      box.current
        ?.querySelector('[data-focus="true"]')
        ?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [focus]);
  return (
    <div className="overflow-hidden rounded-md border bg-card shadow-sheet">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-sm bg-primary text-[10px] font-bold text-primary-foreground">
            W
          </span>
          <p className="truncate text-xs font-medium">Clean ATS preview · not the uploaded layout</p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <label className="flex items-center gap-1">
            <span className="sr-only">Font</span>
            <select
              aria-label="Font"
              value={font}
              onChange={(e) => setResumeFont(e.target.value)}
              className="h-6 rounded border bg-background px-1 text-[11px] text-foreground"
            >
              {!RESUME_FONTS.some((f) => f.name === font) && <option value={font}>{font} (upload)</option>}
              {RESUME_FONTS.map((f) => (
                <option key={f.name} value={f.name} style={{ fontFamily: f.css }}>
                  {f.name}
                </option>
              ))}
            </select>
            <span className="hidden font-mono sm:inline">· 11pt · A4</span>
          </label>
          {showToggle && (
            <label className="flex cursor-pointer items-center gap-1">
              <input
                type="checkbox"
                checked={imgs.on}
                onChange={(e) => toggleResumeImages(e.target.checked)}
              />
              Images
            </label>
          )}
          <span>{changed} changed</span>
          <div className="flex items-center rounded border bg-background">
            <Button
              variant="ghost"
              size="icon"
              title="Zoom out"
              type="button"
              aria-label="Zoom out"
              className="h-6 w-6"
              onClick={() => setZoom((z) => Math.max(50, z - 10))}
            >
              −
            </Button>
            <span className="w-9 text-center font-mono">{zoom}%</span>
            <Button
              variant="ghost"
              size="icon"
              title="Zoom in"
              type="button"
              aria-label="Zoom in"
              className="h-6 w-6"
              onClick={() => setZoom((z) => Math.min(150, z + 10))}
            >
              +
            </Button>
          </div>
        </div>
      </div>
      <div ref={viewport} className="max-h-[75vh] overflow-auto bg-muted p-4">
        <div style={{ zoom: (fit * zoom) / 100 }} className="mx-auto w-fit">
          <div
            ref={box}
            className="relative max-w-none bg-document-paper text-document-ink shadow-sheet [color-scheme:light]"
            style={{
              fontFamily: fontCss(font),
              width: RESUME_PAGE.width / 15,
              padding: RESUME_PAGE.margin / 15,
              fontSize: 44 / 3,
              lineHeight: 1.35,
              minHeight: PAGE_H,
            }}
          >
            {(() => {
              const render = (l: (typeof blocks)[number]) => {
                const i = l.lineIndices[0];
                const t = l.text.trim();
                if (!t) return <div key={i} className="h-2" />;
                const isFocus = !!focus && match(t, focus);
                const target = onPick ? targets.find((o) => match(t, o)) : undefined;
                const mark = `${
                  isFocus
                    ? "bg-warning/20 ring-2 ring-warning rounded-sm transition-colors"
                    : l.lineIndices.some((index) => lines[index]?.changed)
                      ? "bg-primary/15 ring-1 ring-primary rounded-sm transition-colors"
                      : ""
                } ${target && !isFocus ? "cursor-pointer underline decoration-warning/70 decoration-dotted underline-offset-4 hover:bg-warning/10" : ""}`;
                const pick = target
                  ? {
                      "data-focus": isFocus ? "true" : undefined,
                      "data-lines": l.lineIndices.join(" "),
                      role: "button",
                      tabIndex: 0,
                      title: "Open the recommendation for this line",
                      onClick: () => onPick?.(target),
                      onKeyDown: (e: React.KeyboardEvent) => e.key === "Enter" && onPick?.(target),
                    }
                  : {
                      "data-focus": isFocus ? "true" : undefined,
                      "data-lines": l.lineIndices.join(" "),
                    };
                if (l.kind === "name")
                  return (
                    <h3 key={i} data-line={i} className={`mb-1 font-bold text-[24px] ${mark}`}>
                      <Rich t={t} />
                    </h3>
                  );
                if (l.kind === "heading")
                  return (
                    <h4
                      key={i}
                      data-line={i}
                      className={`mb-1.5 mt-4 border-b border-document-ink/70 pb-0.5 text-[14.67px] font-semibold uppercase ${mark}`}
                    >
                      {plain(t)}
                    </h4>
                  );
                if (l.kind === "role")
                  return (
                    <p key={i} data-line={i} className={`mt-2 font-bold ${mark}`}>
                      <Rich t={t} />
                    </p>
                  );
                if (l.kind === "bullet")
                  return (
                    <p
                      key={i}
                      data-line={i}
                      {...pick}
                      className={`relative mb-[2.67px] pl-6 ${mark}`}
                    >
                      <span className="absolute left-2">•</span>
                      <Rich t={t} />
                    </p>
                  );
                return (
                  <p key={i} data-line={i} {...pick} className={`mb-1 ${mark}`}>
                    <Rich t={t} />
                  </p>
                );
              };
              const els = blocks.map(render);
              let h = blocks.findIndex((l) => l.kind === "heading");
              if (h < 0) h = Math.min(1, blocks.length);
              return (
                <>
                  {on && imgs.headshot ? (
                    <div className="flex items-start">
                      <div className="min-w-0 flex-1">{els.slice(0, h)}</div>
                      <div className="shrink-0" style={{ width: 120 }}>
                        <div className="flex justify-end">
                          <Pic img={imgs.headshot} w={HEADSHOT_BOX} h={HEADSHOT_BOX} />
                        </div>
                      </div>
                    </div>
                  ) : (
                    els.slice(0, h)
                  )}
                  {els.slice(h)}
                  {on && imgs.visuals.length > 0 && (
                    <>
                      <h4 className="mb-1.5 mt-4 border-b border-document-ink/70 pb-0.5 text-[14.67px] font-semibold uppercase">
                        Portfolio visuals
                      </h4>
                      <div className="grid grid-cols-2 gap-y-2">
                        {imgs.visuals.map((v, k) => (
                          <div key={k}>
                            <Pic img={v} w={VISUAL_BOX.w} h={VISUAL_BOX.h} />
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      </div>
      <div className="border-t bg-muted/40 px-4 py-1.5 text-[11px] text-muted-foreground">
        A4 · Word pagination may vary with installed fonts
      </div>
    </div>
  );
}

export function ResumePreview(props: Parameters<typeof TextResumePreview>[0]) {
  const [source, setSource] = useState<UploadedDocument | null>(null);
  const [view, setView] = useState<"document" | "text">("text");
  const [failed, setFailed] = useState(false);
  const [resolved, setResolved] = useState(false);
  // An original PDF can't show edits, so jump to the edited view as soon as a change is applied.
  const lastDraft = useRef(props.draft);
  useEffect(() => {
    if (lastDraft.current === props.draft) return;
    lastDraft.current = props.draft;
    if (source?.kind === "pdf" && props.draft !== source.text) setView("text");
  }, [props.draft, source]);
  useEffect(() => {
    let active = true;
    setSource(null); setView("text"); setFailed(false); setResolved(false);
    void findUploadedDocument(props.original).then((document) => {
      if (!active) return;
      setSource(document);
      setView(document?.kind === "pdf" ? "document" : "text");
      setResolved(true);
    });
    return () => { active = false; };
  }, [props.original]);
  if (!resolved)
    return (
      <div className="rounded-md border bg-card p-5 text-sm text-muted-foreground" role="status">
        Loading original document reference…
      </div>
    );
  if (!source)
    return (
      <div className="min-w-0 space-y-2">
        <p className="rounded-md border px-3 py-2 text-xs text-muted-foreground" role="status">
          Clean ATS preview. The original upload is not available in this tab; Word will be rebuilt in a clean layout unless you re-upload the source file.
        </p>
        <TextResumePreview {...props} />
      </div>
    );
  if (failed)
    return (
      <div className="min-w-0 space-y-2">
        <p className="rounded-md border border-destructive/40 px-3 py-2 text-xs text-destructive" role="alert">
          The original file could not be rendered. It remains unchanged; this is the clean ATS preview, not the uploaded layout.
        </p>
        <TextResumePreview {...props} />
      </div>
    );
  return <div className="min-w-0 space-y-2">
    <div role="radiogroup" aria-label="Resume view" className="flex flex-wrap gap-1">
      <Button role="radio" aria-checked={view === "document"} variant={view === "document" ? "secondary" : "ghost"} className="h-10" onClick={() => setView("document")}>{source.kind === "pdf" ? "Original PDF" : "Original Word file"}</Button>
      <Button role="radio" aria-checked={view === "text"} variant={view === "text" ? "secondary" : "ghost"} className="h-10" onClick={() => setView("text")}>Clean ATS preview</Button>
    </div>
    {source.kind === "pdf" && props.draft !== source.text && view === "document" && <p className="text-xs text-muted-foreground" role="status">This is your original PDF. Applied changes are in the clean ATS preview and downloads.</p>}
    {source.kind === "docx" && <p className="text-xs text-muted-foreground" role="status">The original Word formatting is preserved for export. This browser cannot show Word pagination exactly, so the preview is a clearly labelled clean ATS layout.</p>}
    {view === "document" ? (
      source.kind === "pdf" ? (
        <UploadedDocumentPreview source={source} draft={props.draft} focus={props.focus} targets={props.targets} onPick={props.onPick} onError={() => setFailed(true)} />
      ) : (
        <div className="rounded-md border bg-card p-5">
          <FileCheck2 className="h-8 w-8 text-primary" />
          <h3 className="mt-3 font-medium">{source.name}</h3>
          <p className="mt-1 text-sm text-muted-foreground">Your original Word file is stored unchanged. Applied changes patch a copy of this file at download, or the export stops safely if the layout cannot be mapped.</p>
          <Button
            className="mt-4"
            variant="outline"
            onClick={() => {
              const bytes = new Uint8Array(source.buf);
              let binary = "";
              for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
              saveBase64(btoa(binary), source.name, "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
            }}
          >
            <Download />Download original Word
          </Button>
        </div>
      )
    ) : <TextResumePreview {...props} />}
  </div>;
}
