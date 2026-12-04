import { createContext, useContext, useState, type ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/** Splits a long report into calm, focused sections. */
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
}: {
  tabs: { id: string; label: string; content: ReactNode }[];
  journey?: boolean;
}) {
  const [selected, setSelected] = useState(tabs[0]?.id ?? "");
  return (
    <QueueNavigation.Provider value={() => { setSelected("fix"); openPriorityQueue(); }}>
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

const STEPS = [
  { label: "Upload", tag: "Free" },
  { label: "See score", tag: "Free" },
  { label: "Fix gaps", tag: "Free" },
  { label: "Rescore", tag: "Pass" },
  { label: "Download", tag: "Pass" },
];
/** Fixed 5-step map so users always know where they are and which steps need a pass. */
function JourneySteps({ at }: { at: number }) {
  return (
    <ol aria-label="Your progress" className="mb-4 grid grid-cols-5 gap-1 text-xs">
      {STEPS.map((s, i) => {
        const state = i < at ? "done" : i === at ? "now" : "next";
        return (
          <li key={s.label} aria-current={state === "now" ? "step" : undefined} className={`min-w-0 border-t-2 pt-2 ${state === "next" ? "border-border text-muted-foreground" : "border-primary"}`}>
            <span className={`block truncate ${state === "now" ? "font-semibold text-foreground" : ""}`}>{i + 1}. {s.label}</span>
            <span className={`text-[10px] ${s.tag === "Pass" ? "text-primary" : "text-muted-foreground"}`}>{state === "done" ? "Done" : s.tag}</span>
          </li>
        );
      })}
    </ol>
  );
}
