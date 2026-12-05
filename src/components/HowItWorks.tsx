import { ArrowRight, FileCheck2, ListChecks, PencilLine, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";

const STEPS = [
  {
    icon: Upload,
    title: "1. Upload your UX resume",
    text: "Use a text-based PDF, Word file or pasted text. We read it in your browser first and keep the original Word file unchanged.",
  },
  {
    icon: ListChecks,
    title: "2. See what is missing",
    text: "Get a private score and the exact resume lines behind it. The report shows your strongest evidence and the biggest gaps to fix first.",
  },
  {
    icon: PencilLine,
    title: "3. Improve with your facts",
    text: "Use AI or write it yourself. AI can rephrase only the facts you provide; it never invents metrics, ownership or outcomes.",
  },
  {
    icon: FileCheck2,
    title: "4. Check the update and download",
    text: "Free edits stay local. A pass unlocks a fresh score after edits, job-description matching, and Word/PDF downloads.",
  },
];

export function HowItWorks({ compact = false }: { compact?: boolean }) {
  return (
    <section aria-labelledby="how-it-works-title" className="space-y-4">
      <div className="max-w-3xl">
        <p className="text-sm font-medium text-primary">What this tool does</p>
        <h2 id="how-it-works-title" className={compact ? "mt-1 text-2xl" : "mt-2 text-3xl"}>
          From uploaded resume to clearer, evidence-backed bullets
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Built for product and UX designers applying to design roles. It helps you present the
          evidence already in your experience; it does not predict interviews or speak for employers.
        </p>
      </div>
      <ol className={`grid gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
        {STEPS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="rounded-xl border bg-card p-4">
            <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
            <h3 className="mt-3 text-sm font-semibold">{title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{text}</p>
          </li>
        ))}
      </ol>
      {!compact && (
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild>
            <Link to="/check" search={{ job: undefined }}>
              Start with my resume <ArrowRight />
            </Link>
          </Button>
          <p className="text-xs text-muted-foreground">
            First resume check and recommended edits are free. No account or card required.
          </p>
        </div>
      )}
    </section>
  );
}
