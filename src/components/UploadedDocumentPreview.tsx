import { useEffect, useRef, useState } from "react";
import { FileText, Loader2, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { patchedDocx } from "@/lib/docx-patch";
import type { UploadedDocument } from "@/lib/uploaded-document";

export function UploadedDocumentPreview({
  source,
  draft,
  focus,
  targets = [],
  onPick,
  onError,
}: {
  onError?: (() => void) | undefined;
  source: UploadedDocument;
  draft: string;
  focus?: string | undefined;
  targets?: string[] | undefined;
  onPick?: ((line: string) => void) | undefined;
}) {
  const host = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const root = useRef<ShadowRoot | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [zoom, setZoom] = useState(100);
  const [fit, setFit] = useState(1);
  const [width, setWidth] = useState(794);
  const [pages, setPages] = useState(0);
  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const update = () => setFit(Math.min(1, Math.max(1, el.clientWidth - 32) / width));
    const observer = new ResizeObserver(update);
    observer.observe(el);
    update();
    return () => observer.disconnect();
  }, [width]);
  useEffect(() => {
    let cancelled = false;
    const render = async () => {
      if (!host.current) return;
      root.current ??= host.current.attachShadow({ mode: "open" });
      const shadow = root.current;
      setBusy(true);
      setError("");
      try {
        const body = document.createElement("div");
        const styles = document.createElement("div");
        if (source.kind === "pdf") {
          const pdfjs = await import("pdfjs-dist");
          const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
          pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
          const task = pdfjs.getDocument({ data: source.buf.slice(0) });
          const pdf = await task.promise;
          try {
            for (let i = 1; i <= pdf.numPages; i++) {
              const page = await pdf.getPage(i);
              const view = page.getViewport({ scale: 96 / 72 });
              const canvas = document.createElement("canvas");
              canvas.width = Math.ceil(view.width * 1.5);
              canvas.height = Math.ceil(view.height * 1.5);
              canvas.style.width = `${view.width}px`;
              canvas.style.height = `${view.height}px`;
              canvas.setAttribute("aria-label", `Original PDF page ${i}`);
              const context = canvas.getContext("2d");
              if (!context) throw new Error("Unable to display PDF pages.");
              await page.render({
                canvasContext: context,
                canvas,
                viewport: page.getViewport({ scale: 2 }),
              }).promise;
              // Canvas pixels are not clickable: lay the PDF's own link areas over the page.
              const sheet = document.createElement("div");
              sheet.className = "pdf-page";
              sheet.style.width = `${view.width}px`;
              sheet.style.height = `${view.height}px`;
              sheet.append(canvas);
              const notes = await page.getAnnotations().catch(() => []);
              for (const a of notes as Array<{ subtype?: string; url?: string; unsafeUrl?: string; rect?: number[] }>) {
                const url = a.url ?? a.unsafeUrl;
                if (a.subtype !== "Link" || !url || !/^(https?:|mailto:)/i.test(url) || !a.rect) continue;
                const [vx = 0, , , vy = 0] = page.view;
                const k = 96 / 72;
                const [r0 = 0, r1 = 0, r2 = 0, r3 = 0] = a.rect;
                const x1 = (r0 - vx) * k, x2 = (r2 - vx) * k, y1 = (vy - r1) * k, y2 = (vy - r3) * k;
                const link = document.createElement("a");
                link.href = url;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.title = url;
                link.className = "pdf-link";
                Object.assign(link.style, {
                  left: `${Math.min(x1, x2)}px`,
                  top: `${Math.min(y1, y2)}px`,
                  width: `${Math.abs(x2 - x1)}px`,
                  height: `${Math.abs(y2 - y1)}px`,
                });
                sheet.append(link);
              }
              body.append(sheet);
              if (i === 1 && !cancelled) setWidth(view.width);
            }
            if (!cancelled) setPages(pdf.numPages);
          } finally {
            await task.destroy();
          }
        } else {
          const blob = await patchedDocx(draft, source);
          if (!blob)
            throw new Error(
              "This edit could not be matched safely to your Word file. Your original is unchanged.",
            );
          const { renderAsync } = await import("docx-preview");
          await renderAsync(blob, body, styles, {
            inWrapper: false,
            className: "uploaded-word",
            ignoreWidth: false,
            ignoreHeight: false,
            ignoreFonts: false,
            renderHeaders: true,
            renderFooters: true,
            renderFootnotes: true,
            breakPages: true,
            ignoreLastRenderedPageBreak: false,
            useBase64URL: true,
            renderAltChunks: false,
          });
          // Missing Office fonts otherwise fall back to the browser's serif default.
          body.querySelectorAll<HTMLElement>("[style]").forEach((element) => {
            if (element.style.fontFamily) element.style.fontFamily += ", Arial, sans-serif";
          });
          body.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((a) => {
            if (/^(https?:|mailto:)/i.test(a.getAttribute("href") ?? "")) {
              a.target = "_blank";
              a.rel = "noopener noreferrer";
              a.addEventListener("click", (e) => e.stopPropagation());
            }
          });
          const sheets = body.querySelectorAll<HTMLElement>("section.uploaded-word");
          if (!sheets.length) throw new Error("Unable to display your Word document.");
          const first = sheets[0];
          if (first && !cancelled) {
            const pageWidth = parseFloat(first.style.width);
            setWidth(
              Number.isFinite(pageWidth)
                ? pageWidth * (first.style.width.endsWith("pt") ? 96 / 72 : 1)
                : 794,
            );
            setPages(sheets.length);
          }
        }
        if (cancelled) return;
        const css = document.createElement("style");
        css.textContent = `:host{display:block;font-family:Arial,sans-serif;line-height:normal;letter-spacing:normal} section.uploaded-word,.pdf-page{display:block;margin:0 0 16px;box-shadow:var(--shadow-sheet);background:var(--document-paper)} .review-target{cursor:pointer;outline:1px dotted var(--warning)} .review-target:focus-visible{outline:2px solid var(--ring)} .review-focus{outline:2px solid var(--warning)} .review-changed{outline:2px solid var(--primary);background:color-mix(in oklab,var(--primary) 16%,transparent);border-radius:2px} a{cursor:pointer} .pdf-page{position:relative} .pdf-page canvas{display:block} .pdf-link{position:absolute;display:block} .pdf-link:hover{background:color-mix(in oklab,var(--primary) 14%,transparent);outline:1px solid var(--primary)}`;
        shadow.replaceChildren(styles, css, body);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Unable to display this file.");
          // Fall back to the edited text view so applied changes stay visible.
          if (source.kind !== "pdf") onError?.();
        }
      } finally {
        if (!cancelled) setBusy(false);
      }
    };
    void render();
    return () => {
      cancelled = true;
    };
  }, [source, draft]);
  useEffect(() => {
    if (busy || source.kind === "pdf") return;
    const normalize = (text: string) =>
      text
        .replace(/^[\s•\-*]+/, "")
        .replace(/\*\*/g, "")
        .replace(/\s+/g, " ")
        .trim();
    const original = new Set(source.text.split("\n").map(normalize));
    const changed = new Set(
      draft
        .split("\n")
        .map(normalize)
        .filter((line) => line && !original.has(line)),
    );
    const cleanups: (() => void)[] = [];
    root.current?.querySelectorAll<HTMLElement>("p").forEach((p) => {
      const text = normalize(p.textContent ?? "");
      p.classList.remove("review-focus", "review-target", "review-changed");
      const target = targets.find((line) => normalize(line) === text);
      if (changed.has(text)) p.classList.add("review-changed");
      if (focus && text === normalize(focus)) p.classList.add("review-focus");
      if (target && onPick) {
        p.classList.add("review-target");
        p.tabIndex = 0;
        p.setAttribute("role", "button");
        p.setAttribute("aria-label", `Review: ${text}`);
        const pick = (e: Event) => {
          if (!(e.target instanceof Element && e.target.closest("a"))) onPick(target);
        };
        const keyboard = (e: KeyboardEvent) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onPick(target);
          }
        };
        p.addEventListener("click", pick);
        p.addEventListener("keydown", keyboard);
        cleanups.push(() => {
          p.removeEventListener("click", pick);
          p.removeEventListener("keydown", keyboard);
          p.removeAttribute("role");
          p.removeAttribute("tabindex");
          p.removeAttribute("aria-label");
        });
      }
    });
    return () => cleanups.forEach((cleanup) => cleanup());
  }, [busy, source, draft, focus, targets, onPick]);
  return (
    <div className="min-w-0 overflow-hidden rounded-md border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
        <p className="flex min-w-0 flex-1 items-center gap-2 text-xs font-medium">
          <FileText className="h-4 w-4 shrink-0" />
          <span className="truncate" title={source.name}>
            {source.name}
          </span>
        </p>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            aria-label="Zoom out"
            title="Zoom out"
            onClick={() => setZoom((z) => Math.max(50, z - 10))}
          >
            <ZoomOut />
          </Button>
          <span className="w-10 text-center text-xs tabular-nums">{zoom}%</span>
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            aria-label="Zoom in"
            title="Zoom in"
            onClick={() => setZoom((z) => Math.min(150, z + 10))}
          >
            <ZoomIn />
          </Button>
        </div>
      </div>
      <div
        ref={viewport}
        className="max-h-[75vh] overflow-auto bg-muted p-4"
        aria-label="Uploaded document preview"
        aria-busy={busy}
      >
        {busy && (
          <p role="status" className="flex items-center gap-2 py-3 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
            Loading document…
          </p>
        )}
        {error && (
          <p role="alert" className="py-3 text-sm text-destructive">
            {error}
          </p>
        )}
        <div
          className={busy || error ? "hidden" : "mx-auto w-fit"}
          style={{ zoom: (fit * zoom) / 100 }}
        >
          <div ref={host} />
        </div>
      </div>
      <p className="border-t px-3 py-2 text-[11px] text-muted-foreground">
        {source.kind === "pdf"
          ? "Original PDF · edits appear in Edited text"
          : "Uploaded Word layout · browser fonts and page breaks may differ from Word"}
        {pages > 0 ? ` · ${pages} page${pages === 1 ? "" : "s"}` : ""}
      </p>
    </div>
  );
}
