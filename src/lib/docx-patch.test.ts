import { describe, expect, it } from "vitest";
import JSZip from "jszip";
import {
  documentLineManifest,
  paraText,
  patchDocumentXml,
  patchedDocx,
  setParaText,
} from "./docx-patch";

const p = (runs: string, numbered = false) =>
  `<w:p><w:pPr>${numbered ? "<w:numPr><w:numId w:val=\"1\"/></w:numPr>" : ""}<w:jc w:val="center"/></w:pPr>${runs}</w:p>`;
const r = (t: string, bold = false) => `<w:r><w:rPr>${bold ? "<w:b/>" : ""}<w:rFonts w:ascii="Aptos"/></w:rPr><w:t>${t}</w:t></w:r>`;
const xml = `<w:body>${p(r("Jane Doe"))}${p(r("AI and Product:", true) + r(" Built a framework"), true)}${p(r("Led a team"), true)}<w:sectPr/></w:body>`;
const text = "Jane Doe\n- AI and Product: Built a framework\n- Led a team";

describe("patchDocumentXml", () => {
  it("rewrites a line in place and keeps its bold label and formatting", () => {
    const out = patchDocumentXml(xml, text, text.replace("Built a framework", "Built a framework used by 40 designers"))!;
    expect(out).toContain("<w:b/>");
    expect(out).toContain("<w:numPr>");
    const paras = out.match(/<w:p>[\s\S]*?<\/w:p>/g)!;
    expect(paraText(paras[1]!)).toBe("AI and Product: Built a framework used by 40 designers");
    expect(out).toContain("<w:sectPr/>");
  });
  it("inserts a new bullet copying the neighbouring bullet's formatting", () => {
    const out = patchDocumentXml(xml, text, `${text}\n- Shipped a design system`)!;
    const paras = out.match(/<w:p>[\s\S]*?<\/w:p>/g)!;
    expect(paras).toHaveLength(4);
    expect(paraText(paras[3]!)).toBe("Shipped a design system");
    expect(paras[3]).toContain("<w:numPr>");
  });
  it("leaves an unchanged document identical", () => {
    expect(patchDocumentXml(xml, text, text)).toBe(xml);
  });
  it("gives up when the text does not match the file", () => {
    expect(patchDocumentXml(xml, "Someone else", "Someone new")).toBeNull();
  });
  it("still edits a bullet when another line can't be located (table, text box or header)", () => {
    const withExtra = "Jane Doe\nPortfolio · jane.design\n- AI and Product: Built a framework\n- Led a team";
    const out = patchDocumentXml(xml, withExtra, withExtra.replace("Led a team", "Led a team of 6 designers"))!;
    const paras = out.match(/<w:p>[\s\S]*?<\/w:p>/g)!;
    expect(paras).toHaveLength(3);
    expect(paraText(paras[2]!)).toBe("Led a team of 6 designers");
    expect(paraText(paras[0]!)).toBe("Jane Doe");
  });
  it("keeps both adjacent revised bullets in their original paragraphs", () => {
    const out = patchDocumentXml(xml, text, text.replace("Built a framework", "Shipped a framework").replace("Led a team", "Managed a team"));
    expect(out).not.toBeNull();
    const paragraphs = out?.match(/<w:p>[\s\S]*?<\/w:p>/g) ?? [];
    expect(paragraphs.map(paraText)).toEqual(["Jane Doe", "AI and Product: Shipped a framework", "Managed a team"]);
    expect(paragraphs.filter((paragraph) => paragraph.includes("<w:numPr>"))).toHaveLength(2);
  });
  it("keeps an untouched suffix hyperlink and its label when earlier text changes", () => {
    const paragraph = p(r("View my work: ") + `<w:hyperlink r:id="rId7">${r("Portfolio", true)}</w:hyperlink>`);
    const changed = setParaText(paragraph, "Explore my work: Portfolio");
    expect(paraText(changed)).toBe("Explore my work: Portfolio");
    expect(changed).toContain(`<w:hyperlink r:id="rId7">${r("Portfolio", true)}</w:hyperlink>`);
  });
  it("preserves table geometry and section settings when changing a cell", () => {
    const table = `<w:body><w:tbl><w:tblPr><w:tblW w:w="9000"/></w:tblPr><w:tr><w:tc>${p(r("Jane Doe"))}</w:tc><w:tc>${p(r("Led a team"))}</w:tc></w:tr></w:tbl><w:sectPr><w:pgMar w:left="720"/></w:sectPr></w:body>`;
    const out = patchDocumentXml(table, "Jane Doe\nLed a team", "Jane Doe\nLed a product team");
    expect(out).toBe(table.replace("Led a team", "Led a product team").replace("<w:t>Led a product team</w:t>", '<w:t xml:space="preserve">Led a product team</w:t>'));
  });
  it("inserts text at a run boundary without removing the next run", () => {
    const paragraph = p(r("Led ") + r("a team", true));
    expect(paraText(setParaText(paragraph, "Led a design team"))).toBe("Led a design team");
  });
  it("keeps repeated identical source lines attached to their occurrence", () => {
    const repeated = `<w:body>${p(r("Led a team"))}${p(r("Led a team"))}<w:sectPr/></w:body>`;
    const source = "Led a team\nLed a team";
    const out = patchDocumentXml(repeated, source, "Led a team\nLed a platform team");
    expect(out).not.toBeNull();
    const paragraphs = out?.match(/<w:p>[\s\S]*?<\/w:p>/g) ?? [];
    expect(paragraphs.map(paraText)).toEqual(["Led a team", "Led a platform team"]);
  });
  it("builds source-line anchors without confusing repeated text or unmapped header text", () => {
    const repeated = `<w:body>${p(r("Header text"))}${p(r("Led a team"))}${p(r("Led a team"))}</w:body>`;
    expect(documentLineManifest(repeated, "Logo header\nLed a team\nLed a team")).toEqual([
      { line: 0, text: "Logo header", paragraph: null, part: "word/document.xml" },
      { line: 1, text: "Led a team", paragraph: 1, part: "word/document.xml" },
      { line: 2, text: "Led a team", paragraph: 2, part: "word/document.xml" },
    ]);
  });
  it("can safely patch many sequential revisions from the same original bytes", () => {
    let draft = text;
    for (let i = 1; i <= 10; i++) {
      draft = draft.replace(`AI and Product: Built a framework${i > 1 ? ` v${i - 1}` : ""}`, `AI and Product: Built a framework v${i}`);
      const out = patchDocumentXml(xml, text, draft);
      expect(out).not.toBeNull();
      const paragraphs = out?.match(/<w:p>[\s\S]*?<\/w:p>/g) ?? [];
      expect(paraText(paragraphs[1]!)).toBe(`AI and Product: Built a framework v${i}`);
      expect(paragraphs.filter((x) => x.includes("<w:numPr>"))).toHaveLength(2);
    }
  });
  it("does not alter package images or relationships while patching the document", async () => {
    const zip = new JSZip();
    zip.file("word/document.xml", xml);
    zip.file("word/media/image1.png", Uint8Array.from([1, 2, 3, 4]));
    zip.file("word/_rels/document.xml.rels", '<Relationships><Relationship Id="rId7" Target="https://example.com"/></Relationships>');
    const bytes = await zip.generateAsync({ type: "arraybuffer" });
    const out = await patchedDocx(
      text.replace("Led a team", "Led a team of 6"),
      { buf: bytes, text, name: "original.docx", kind: "docx" },
    );
    expect(out).not.toBeNull();
    const outBytes = await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(out!);
    });
    const patched = await JSZip.loadAsync(outBytes);
    expect(new Uint8Array(await patched.file("word/media/image1.png")!.async("arraybuffer"))).toEqual(
      Uint8Array.from([1, 2, 3, 4]),
    );
    expect(await patched.file("word/_rels/document.xml.rels")!.async("string")).toContain("rId7");
    const documentXml = await patched.file("word/document.xml")!.async("string");
    expect((documentXml.match(/<w:p>[\s\S]*?<\/w:p>/g) ?? []).map(paraText)).toEqual([
      "Jane Doe",
      "AI and Product: Built a framework",
      "Led a team of 6",
    ]);
  });
});
