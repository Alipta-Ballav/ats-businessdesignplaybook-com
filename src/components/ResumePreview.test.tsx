import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { UploadedDocument } from "@/lib/uploaded-document";
import { ResumePreview } from "./ResumePreview";

const documents = vi.hoisted(() => ({ current: null as UploadedDocument | null }));
const rendered = vi.hoisted(() => vi.fn());

vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    disconnect() {}
  },
);

vi.mock("@/lib/uploaded-document", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/uploaded-document")>();
  return {
    ...actual,
    findUploadedDocument: vi.fn(async () => documents.current),
  };
});

vi.mock("@/components/UploadedDocumentPreview", () => ({
  UploadedDocumentPreview: (props: { draft: string }) => {
    rendered(props);
    return <div aria-label="Mock patched Word preview">{props.draft}</div>;
  },
}));

const original = "Asha Rao\nSenior Product Designer\nExperience";
const source = (kind: "docx" | "pdf"): UploadedDocument => ({
  buf: new ArrayBuffer(8),
  text: original,
  name: `resume.${kind}`,
  kind,
});

afterEach(() => {
  cleanup();
  rendered.mockClear();
  documents.current = null;
});

describe("ResumePreview source fidelity", () => {
  it("keeps an uploaded DOCX in patched Word layout after Apply", async () => {
    documents.current = source("docx");
    const { rerender } = render(<ResumePreview original={original} draft={original} />);

    await screen.findByRole("radio", { name: "Word layout preview" });
    expect(screen.getByRole("radio", { name: "Word layout preview" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(screen.getByRole("radio", { name: "Clean ATS preview" })).toHaveAttribute(
      "aria-checked",
      "false",
    );

    const draft = `${original}\n- Added a systems bullet`;
    await act(async () => rerender(<ResumePreview original={original} draft={draft} />));
    expect(screen.getByLabelText("Mock patched Word preview")).toHaveTextContent(
      "Added a systems bullet",
    );
    expect(screen.getByRole("radio", { name: "Word layout preview" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("switches an edited PDF to clean ATS because original PDFs cannot be patched", async () => {
    documents.current = source("pdf");
    const { rerender } = render(<ResumePreview original={original} draft={original} />);
    await screen.findByRole("radio", { name: "Original PDF" });

    rerender(<ResumePreview original={original} draft={`${original}\n- Edited after upload`} />);
    expect(screen.getByRole("radio", { name: "Clean ATS preview" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });
});
