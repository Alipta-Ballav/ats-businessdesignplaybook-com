import { createContext, useContext } from "react";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";

export type CheckStep = "upload" | "profile" | "fix" | "rescore" | "download";
export const CHECK_STEPS: { id: CheckStep; label: string; tag: string }[] = [
  { id: "upload", label: "Upload", tag: "Free first check" },
  { id: "profile", label: "See evidence", tag: "Free" },
  { id: "fix", label: "Improve bullets", tag: "Free" },
  { id: "rescore", label: "Check updated score", tag: "Pass" },
  { id: "download", label: "Download", tag: "Pass" },
];

export const CheckJourneyContext = createContext<{ step: CheckStep; navigate: (step: CheckStep) => void } | null>(null);
export const useCheckJourney = () => useContext(CheckJourneyContext);

export function CheckJourneyNavigation({ hasReport = false }: { hasReport?: boolean }) {
  return <div className="min-w-0 overflow-x-auto border-b">
    <TabsList aria-label="Resume check steps" className="grid h-auto w-full grid-cols-5 gap-0 rounded-none bg-transparent p-0">
      {CHECK_STEPS.map((step, index) => <TabsTrigger
        key={step.id} value={step.id} id={`check-step-${step.id}`} aria-controls={`check-panel-${step.id}`} disabled={!hasReport && step.id !== "upload"}
        className="min-h-20 min-w-0 flex-col gap-1 whitespace-normal rounded-none border-b-2 border-transparent px-1 py-3 text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-accent/40 data-[state=active]:text-primary data-[state=active]:shadow-none disabled:opacity-70 sm:min-h-16 sm:flex-row sm:gap-2 sm:px-3"
      >
        <span aria-hidden="true" className="font-mono text-xs">{step.id === "upload" && hasReport ? "✓" : index + 1}</span>
        <span className="flex min-w-0 flex-col items-center gap-0.5 sm:items-start"><span className="text-xs font-semibold sm:text-sm">{step.label}</span><span className="text-[11px] font-normal">{step.id === "upload" && hasReport ? "Done" : step.tag}</span></span>
      </TabsTrigger>)}
    </TabsList>
  </div>;
}