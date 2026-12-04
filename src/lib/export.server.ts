import type { ResumeImages } from "./resume-images";
import type { ResumeLinks } from "./resume-links";
import type { ResumeStyle } from "./resume-style";

const toBase64 = (bytes: Uint8Array) => {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
};
const fromBase64 = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

export type ExportInput = {
  text: string;
  links: ResumeLinks;
  images?: ResumeImages | undefined;
  style?: ResumeStyle | undefined;
  source?: { base64: string; text: string; name: string } | undefined;
};

/** Word file: the uploaded .docx patched in place when given, else the rebuilt layout. */
export async function buildDocx(input: ExportInput): Promise<{ base64: string; filename: string }> {
  const { patchedDocx } = await import("./docx-patch");
  const { resumeToDocx } = await import("./export-docx");
  const { Packer } = await import("docx");
  if (input.source) {
    const bytes = fromBase64(input.source.base64);
    const blob = await patchedDocx(input.text, { buf: bytes.buffer as ArrayBuffer, text: input.source.text, name: input.source.name, kind: "docx" });
    if (!blob) throw new Error("This edit could not be matched safely to your Word file. Download cancelled to protect your formatting.");
    return { base64: toBase64(new Uint8Array(await blob.arrayBuffer())), filename: input.source.name.replace(/\.docx$/i, "") + "-revised.docx" };
  }
  const base64 = await Packer.toBase64String(resumeToDocx(input.text, input.images, input.links, input.style ?? null));
  return { base64, filename: "resume-revised.docx" };
}

/** Clean ATS PDF with embedded Noto Sans (fetched from this site's own public fonts). */
export async function buildPdf(input: ExportInput, origin: string): Promise<{ base64: string; filename: string }> {
  const { jsPDF } = await import("jspdf");
  const { PDF_PAGE, renderResumePdf } = await import("./export-pdf");
  const pdf = new jsPDF({ unit: "pt", format: [PDF_PAGE.width, PDF_PAGE.height], compress: true });
  await Promise.all((["Regular", "Bold"] as const).map(async (weight) => {
    const response = await fetch(new URL(`/fonts/NotoSans-${weight}.ttf`, origin));
    if (!response.ok) throw new Error("Could not load the PDF font. Please try again.");
    pdf.addFileToVFS(`${weight}.ttf`, toBase64(new Uint8Array(await response.arrayBuffer())));
    pdf.addFont(`${weight}.ttf`, "NotoSans", weight === "Bold" ? "bold" : "normal");
  }));
  pdf.setProperties({ title: "Revised resume", creator: "FutureTalent AI" });
  const out = renderResumePdf(pdf, input.text, input.links).output("arraybuffer");
  return { base64: toBase64(new Uint8Array(out)), filename: "resume-revised.pdf" };
}
