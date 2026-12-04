import { expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { buildDocx, buildPdf } from "./export.server";

it("builds a Word file on the server", async () => {
  const out = await buildDocx({ text: "Jane Doe\nProduct Designer\n\nEXPERIENCE\n- Led checkout redesign", links: {} });
  expect(out.filename).toBe("resume-revised.docx");
  expect(atob(out.base64).slice(0, 2)).toBe("PK");
});
it("builds a PDF on the server", async () => {
  vi.stubGlobal("fetch", async (u: URL) => new Response(readFileSync(`public${u.pathname}`)));
  const out = await buildPdf({ text: "Jane Doe\nProduct Designer\n\nEXPERIENCE\n- Led checkout ₹ redesign", links: {} }, "http://x");
  expect(atob(out.base64).slice(0, 5)).toBe("%PDF-");
  vi.unstubAllGlobals();
});
