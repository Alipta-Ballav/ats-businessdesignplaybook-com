import { afterEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { ReportTabs } from "./ReportTabs";

afterEach(cleanup);

function Draft() {
  const [proposal, setProposal] = useState("");
  const [applied, setApplied] = useState("Original bullet");
  return <>
    <input aria-label="Proposal" value={proposal} onChange={(event) => setProposal(event.target.value)} />
    <button onClick={() => setApplied(proposal)}>Apply</button>
    <output aria-label="Applied resume">{applied}</output>
  </>;
}

it("retains both an unapplied proposal and applied resume across audit and parsing tabs", () => {
  render(<ReportTabs tabs={[
    { id: "fix", label: "Fix & polish", content: <Draft /> },
    { id: "profile", label: "Audit", content: <p>Audit</p> },
    { id: "ats", label: "Parsing", content: <p>Parsing</p> },
  ]} />);
  fireEvent.change(screen.getByRole("textbox", { name: "Proposal" }), { target: { value: "Conducted five interviews" } });
  fireEvent.click(screen.getByRole("tab", { name: "Audit" }));
  fireEvent.click(screen.getByRole("tab", { name: "Fix & polish" }));
  expect(screen.getByRole("textbox", { name: "Proposal" })).toHaveValue("Conducted five interviews");
  expect(screen.getByLabelText("Applied resume")).toHaveTextContent("Original bullet");
  fireEvent.click(screen.getByRole("button", { name: /^Apply$/ }));
  fireEvent.click(screen.getByRole("tab", { name: "Parsing" }));
  fireEvent.click(screen.getByRole("tab", { name: "Fix & polish" }));
  expect(screen.getByLabelText("Applied resume")).toHaveTextContent("Conducted five interviews");
});

it("keeps the draft usable while the score remains visible in the continuous flow", () => {
  render(<ReportTabs stacked journey tabs={[
    { id: "profile", label: "Score", content: <p>Score summary</p> },
    { id: "fix", label: "Fix", content: <Draft /> },
  ]} />);
  expect(screen.getByText("Score summary")).toBeVisible();
  fireEvent.change(screen.getByRole("textbox", { name: "Proposal" }), { target: { value: "Led eight customer interviews" } });
  fireEvent.click(screen.getByRole("button", { name: /^Apply$/ }));
  expect(screen.getByLabelText("Applied resume")).toHaveTextContent("Led eight customer interviews");
  expect(screen.getByRole("textbox", { name: "Proposal" })).toHaveValue("Led eight customer interviews");
});