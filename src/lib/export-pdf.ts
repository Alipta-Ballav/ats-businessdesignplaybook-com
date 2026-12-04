import { RESUME_PAGE, inlineRuns, resumeBlocks } from "./export-docx";
import type { jsPDF } from "jspdf";
import { getResumeLinks, linkSegments, type ResumeLinks } from "./resume-links";

export const PDF_PAGE = {
  width: RESUME_PAGE.width / 20,
  height: RESUME_PAGE.height / 20,
  margin: RESUME_PAGE.margin / 20,
};

/** Selectable text; fixed A4 geometry; no screenshots or rasterized resume text. */
export function renderResumePdf(pdf: jsPDF, text: string, links: ResumeLinks = {}) {
  const { width, height, margin } = PDF_PAGE;
  const bottom = height - margin;
  let y = margin;
  const newPage = () => { pdf.addPage(); y = margin; };
  const blocks = resumeBlocks(text);
  blocks.forEach((block, index) => {
    const bold = block.kind === "name" || block.kind === "heading" || block.kind === "role";
    const size = block.kind === "name" ? 18 : 11;
    const leading = size * 1.45;
    const before = block.kind === "heading" ? 12 : block.kind === "role" ? 6 : 0;
    const after = block.kind === "bullet" ? 2 : 4;
    const indent = block.kind === "bullet" ? 18 : 0;
    pdf.setFont("NotoSans", bold ? "bold" : "normal");
    pdf.setFontSize(size);
    const content = inlineRuns(block.text).map(run => run.text).join("");
    const lines = pdf.splitTextToSize(content, width - 2 * margin - indent) as string[];
    const keepNext = (block.kind === "heading" || block.kind === "role") && index < blocks.length - 1;
    const needed = before + lines.length * leading + after + (keepNext ? 32 : 0);
    if (y + needed > bottom && needed < bottom - margin) newPage();
    y += before;
    lines.forEach((line, lineIndex) => {
      if (y + leading > bottom) newPage();
      if (block.kind === "bullet" && lineIndex === 0) pdf.text("•", margin + 6, y + size);
      pdf.text(line, margin + indent, y + size);
      let x = margin + indent;
      for (const seg of linkSegments(line, links)) {
        const w = pdf.getTextWidth(seg.text);
        if (seg.url) pdf.link(x, y, w, leading, { url: seg.url });
        x += w;
      }
      y += leading;
    });
    y += after;
  });
  return pdf;
}

/** Paid download: the server checks the pass and builds the PDF; the browser only saves it. */
export async function downloadResumePdf(text: string) {
  const { exportResume } = await import("./export.functions");
  const { saveBase64 } = await import("./export-docx");
  const out = await exportResume({ data: { format: "pdf", text, links: getResumeLinks() } });
  saveBase64(out.base64, out.filename, "application/pdf");
}
