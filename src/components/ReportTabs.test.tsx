import { afterEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { ReportTabs } from "./ReportTabs";
import { CheckJourneyNavigation } from "./CheckJourney";
import { Tabs } from "./ui/tabs";

afterEach(cleanup);

it("prevents moving beyond Upload until a report exists", () => {
  render(<Tabs value="upload"><CheckJourneyNavigation /></Tabs>);
  for (const name of ["See evidence", "Improve bullets", "Check updated score", "Download"]) {
    expect(screen.getByRole("tab", { name: new RegExp(name) })).toBeDisabled();
  }
  expect(screen.getByRole("tab", { name: /Upload/ })).toBeEnabled();
});

it("retains proposals and applied text across all five journey steps", () => {
  render(<ReportTabs journey upload={<p>Original file</p>} tabs={[
    { id: "profile", label: "Score", content: <p>Score</p> },
    { id: "fix", label: "Fix", content: <Draft /> },
  ]} />);
  fireEvent.mouseDown(screen.getByRole("tab", { name: /Improve bullets/ }), { button: 0, ctrlKey: false });
  fireEvent.change(screen.getByRole("textbox", { name: "Proposal" }), { target: { value: "Led eight customer interviews" } });
  for (const name of ["Check updated score", "Download", "Upload", "See evidence", "Improve bullets"]) {
    fireEvent.mouseDown(screen.getByRole("tab", { name: new RegExp(name) }), { button: 0, ctrlKey: false });
  }
  expect(screen.getByRole("textbox", { name: "Proposal" })).toHaveValue("Led eight customer interviews");
  expect(screen.getByLabelText("Applied resume")).toHaveTextContent("Original bullet");
  fireEvent.click(screen.getByRole("button", { name: /^Apply$/ }));
  fireEvent.mouseDown(screen.getByRole("tab", { name: /Download/ }), { button: 0, ctrlKey: false });
  fireEvent.mouseDown(screen.getByRole("tab", { name: /Improve bullets/ }), { button: 0, ctrlKey: false });
  expect(screen.getByLabelText("Applied resume")).toHaveTextContent("Led eight customer interviews");
});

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