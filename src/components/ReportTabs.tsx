import { createContext, useContext, useState, type ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckJourneyContext, CheckJourneyNavigation, type CheckStep } from "@/components/CheckJourney";

/** Keeps score actions connected to the visible recommendation queue. */
const QueueNavigation = createContext<(() => void) | null>(null);
export function openPriorityQueue() {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    window.dispatchEvent(new Event("ft-open-priority-queue"));
    const queue = [...document.querySelectorAll<HTMLElement>("[data-priority-queue]")].find((element) => element.getClientRects().length > 0);
    queue?.focus({ preventScroll: true });
    if (queue) {
      const headerHeight = document.querySelector("header.sticky")?.getBoundingClientRect().height ?? 0;
      window.scrollTo({ top: window.scrollY + queue.getBoundingClientRect().top - headerHeight - 16, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
  }));
}
export function useQueueNavigation() {
  return useContext(QueueNavigation) ?? openPriorityQueue;
}

export function ReportTabs({
  tabs,
  journey = false,
  stacked = false,
  upload,
}: {
  tabs: { id: string; label: string; content: ReactNode }[];
  journey?: boolean;
  /** Shows the score and editor in one continuous flow instead of separate tabs. */
  stacked?: boolean;
  upload?: ReactNode;
}) {
  const [selected, setSelected] = useState(tabs[0]?.id ?? "");
  const goToQueue = () => { setSelected("fix"); openPriorityQueue(); };

  if (journey && !stacked) return <JourneyReport tabs={tabs} upload={upload} />;

  if (stacked) {
    return (
      <QueueNavigation.Provider value={goToQueue}>
        {journey && <JourneySteps at={selected === "fix" ? 2 : 1} />}
        <div className="space-y-8">
          {tabs.map((tab) => <div key={tab.id} className="space-y-6">{tab.content}</div>)}
        </div>
      </QueueNavigation.Provider>
    );
  }

  return (
    <QueueNavigation.Provider value={goToQueue}>
      {journey && <JourneySteps at={selected === "fix" ? 2 : 1} />}
      <Tabs value={selected} onValueChange={setSelected} className="space-y-6">
        <TabsList className="h-auto w-full flex-wrap justify-start gap-x-5 gap-y-1 rounded-none border-b bg-transparent p-0">
          {tabs.map((t) => (
            <TabsTrigger
              key={t.id}
              value={t.id}
              className="min-h-10 rounded-none border-b-2 border-transparent bg-transparent px-0 py-3 text-sm font-medium text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none"
            >
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {tabs.map((t) => (
          <TabsContent key={t.id} value={t.id} forceMount className="mt-0 space-y-6 data-[state=inactive]:hidden">
            {t.content}
          </TabsContent>
        ))}
      </Tabs>
    </QueueNavigation.Provider>
  );
}

function JourneyReport({ tabs, upload }: { tabs: { id: string; label: string; content: ReactNode }[]; upload?: ReactNode }) {
  const [step, setStep] = useState<CheckStep>("profile");
  const editorVisible = step === "fix" || step === "rescore" || step === "download";
  const goToQueue = () => { setStep("fix"); openPriorityQueue(); };
  return <QueueNavigation.Provider value={goToQueue}>
    <CheckJourneyContext.Provider value={{ step, navigate: setStep }}>
      <Tabs value={step} onValueChange={(value) => {
        if (value === "upload" || value === "profile" || value === "fix" || value === "rescore" || value === "download") setStep(value);
      }} className="space-y-5">
        <CheckJourneyNavigation hasReport />
        <TabsContent id="check-panel-upload" aria-labelledby="check-step-upload" value="upload" forceMount className="mt-0 space-y-4 data-[state=inactive]:hidden">{upload}</TabsContent>
        <TabsContent id="check-panel-profile" aria-labelledby="check-step-profile" value="profile" forceMount className="mt-0 space-y-5 data-[state=inactive]:hidden">
          {tabs.find((tab) => tab.id === "profile")?.content}
          <details className="border-t pt-3">
            <summary className="cursor-pointer py-3 text-sm font-medium">File readability & extracted text</summary>
            <div className="space-y-4 pt-3">{tabs.find((tab) => tab.id === "readability")?.content}</div>
          </details>
        </TabsContent>
        {/* One editor instance owns the draft, undo, proposals and verified result across all steps. */}
        <div role="tabpanel" id={`check-panel-${editorVisible ? step : "fix"}`} aria-labelledby={`check-step-${editorVisible ? step : "fix"}`} hidden={!editorVisible} className="space-y-4">
          {tabs.find((tab) => tab.id === "fix")?.content}
        </div>
      </Tabs>
    </CheckJourneyContext.Provider>
  </QueueNavigation.Provider>;
}

const STEPS = [
  { label: "Upload", tag: "Free" },
  { label: "See score", tag: "Free" },
  { label: "Fix gaps", tag: "Free" },
  { label: "Rescore", tag: "Pass" },
  { label: "Download", tag: "Pass" },
];
/** Compact 5-step map: current position and pass requirements without another panel. */
function JourneySteps({ at }: { at: number }) {
  return (
    <ol aria-label="Your progress" className="flex flex-wrap items-center gap-x-2 gap-y-1 border-y py-2 text-[11px]">
      {STEPS.map((step, index) => {
        const state = index < at ? "done" : index === at ? "now" : "next";
        return (
          <li key={step.label} aria-current={state === "now" ? "step" : undefined} className="flex items-center gap-1.5">
            {index > 0 && <span aria-hidden="true" className="mr-1 text-border">→</span>}
            <span className={`font-mono ${state === "next" ? "text-muted-foreground" : "text-primary"}`}>{state === "done" ? "✓" : index + 1}</span>
            <span className={state === "now" ? "font-semibold text-foreground" : state === "done" ? "text-foreground" : "text-muted-foreground"}>{step.label}</span>
            <span className={step.tag === "Pass" && state !== "done" ? "text-primary" : "text-muted-foreground"}>· {state === "done" ? "Done" : step.tag}</span>
          </li>
        );
      })}
    </ol>
  );
}
