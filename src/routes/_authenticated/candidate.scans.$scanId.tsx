import { NewCheckButton } from "@/components/NewCheckButton";
import { useEffect, useState } from "react";
import type { Candidate } from "@/lib/scoring";
import { JobDiagnostics } from "@/components/JobDiagnostics";
import { LiveEditor } from "@/components/LiveEditor";
import { FtiReport } from "@/components/FtiReport";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { q, scanToPair } from "@/lib/db";
import { evaluate } from "@/lib/scoring";
import { resumeTips } from "@/lib/tips";
import { ScoreDetails, ScoreHeader } from "@/components/ScoreReport";
import { Card, StatusBadge } from "@/components/ui-bits";
import { ReadabilityPanel } from "@/components/ReadabilityPanel";
import { BusinessPlaybook } from "@/components/BusinessPlaybook";
import { ReportTabs } from "@/components/ReportTabs";
import { formatRisks } from "@/lib/scoring";
import { QuickVerdict } from "@/components/QuickVerdict";
import { clearEditorHandoff, loadEditorHandoff } from "@/lib/editor-session";

export const Route = createFileRoute("/_authenticated/candidate/scans/$scanId")({
  head: () => ({
    meta: [
      { title: "Your resume score — FutureTalent AI" },
      {
        name: "description",
        content: "Your scores, the evidence behind them, and how to improve.",
      },
      { property: "og:title", content: "Your resume score — FutureTalent AI" },
      {
        property: "og:description",
        content: "Your scores, the evidence behind them, and how to improve.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ScanResult,
});

function ReportHeader({ subtitle, onConfirm }: { subtitle: string; onConfirm: () => void }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold">Resume check</h1>
        <p className="mt-0.5 break-words text-xs text-muted-foreground">{subtitle}</p>
      </div>
      <NewCheckButton note="Your current check stays saved in your history. Unsaved edits here will be lost." onConfirm={onConfirm} />
    </header>
  );
}

function ScanResult() {
  const { scanId } = Route.useParams();
  const nav = useNavigate();
  const [handoff] = useState(() => loadEditorHandoff(scanId));
  const { data: s, isLoading } = useQuery(q.scan(scanId));
  const [verified, setVerified] = useState<Candidate | null>(null);
  useEffect(() => setVerified(null), [scanId]);
  if (isLoading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (!s)
    return (
      <p>
        Result not found.{" "}
        <Link to="/candidate" className="underline">
          Back
        </Link>
      </p>
    );
  const { job, cand } = scanToPair(s);
  const current = verified ?? cand;
  const ev = evaluate(job, current);
  const tips = resumeTips(job, cand);
  const risks = formatRisks(s.resume_text ?? "").length;
  const startNew = () => nav({ to: "/candidate" });
  const editor = (
    <LiveEditor compact key={scanId} job={job} cand={cand} resume={s.resume_text ?? ""} onRescored={setVerified} initialSession={handoff} onSessionChange={() => clearEditorHandoff()} />
  );
  const upload = <div className="space-y-4">
    <h2 className="text-lg font-semibold">Your uploaded resume</h2>
    <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-md border bg-muted/30 p-4 text-sm">{s.resume_text ?? ""}</pre>
    <NewCheckButton label="Replace resume" note="Your current check stays saved in your history. Unsaved edits here will be lost." onConfirm={startNew} />
  </div>;

  if (!s.job_description.trim())
    return (
      <div className="w-full space-y-4">
        <ReportHeader subtitle={current.name || "Your design resume"} onConfirm={startNew} />
        <ReportTabs journey upload={upload} tabs={[
          {
            id: "profile",
            label: "Score & 8 rubrics",
            content: <>
              <QuickVerdict c={current} risks={risks} />
              <details className="rounded-xl border bg-card">
                <summary className="flex min-h-12 cursor-pointer items-center px-5 text-sm font-medium">See the full 8-dimension breakdown</summary>
                <div className="border-t p-5">                <FtiReport c={current} fixLabel="Next: improve these evidence gaps" /></div>
              </details>
            </>,
          },
          { id: "fix", label: "Live fix & edit", content: editor },
          { id: "readability", label: "System readability", content: <ReadabilityPanel resume={s.resume_text ?? ""} /> },
        ]} />
        <BusinessPlaybook />
      </div>
    );

  return (
    <div className="w-full space-y-4">
      <ReportHeader subtitle={s.job_title} onConfirm={startNew} />
      <ReportTabs
        journey
        upload={upload}
        tabs={[
          {
            id: "profile",
            label: "Score & 8 rubrics",
            content: <>
              <QuickVerdict c={current} risks={risks} />
              <Card className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div>
                  <p className="text-xs text-muted-foreground">Role fit result</p>
                  <div className="mt-2"><StatusBadge status={ev.status} /></div>
                </div>
                <ScoreHeader job={job} c={current} />
              </Card>
              <details className="rounded-xl border bg-card">
                <summary className="flex min-h-12 cursor-pointer items-center px-5 text-sm font-medium">See the full 8-dimension breakdown</summary>
                <div className="border-t p-5"><FtiReport c={current} jobText={s.job_description} fixLabel="Next: improve these evidence gaps" /></div>
              </details>
            </>,
          },
          {
            id: "fix",
            label: "Live fix & edit",
            content: <>
              {editor}
              <Card>
                <h2 className="mb-1 font-display text-lg">How to improve your resume</h2>
                <p className="mb-4 text-xs text-muted-foreground">Ordered by impact.</p>
                {tips.length === 0 ? (
                  <p className="text-sm">Your resume shows strong evidence across the board.</p>
                ) : (
                  <ol className="divide-y">
                    {tips.slice(0, 6).map((tip, index) => (
                      <li key={index} className="flex gap-4 py-3 text-sm">
                        <span className="font-mono text-xs text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
                        <div>
                          <p className="font-medium">
                            {tip.title}
                            {tip.kind === "requirement" && <span className="ml-2 font-mono text-[10px] uppercase text-destructive">must-have</span>}
                          </p>
                          <p className="mt-0.5 text-muted-foreground">{tip.detail}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </Card>
            </>,
          },
          {
            id: "readability",
            label: "System readability",
            content: <>
              <ReadabilityPanel resume={s.resume_text ?? ""} />
              <details className="rounded-xl border bg-card">
                <summary className="flex min-h-12 cursor-pointer items-center px-5 text-sm font-medium">The role</summary>
                <div className="border-t p-5"><JobDiagnostics title={s.job_title} description={s.job_description} /></div>
              </details>
              <details className="rounded-xl border bg-card">
                <summary className="flex min-h-12 cursor-pointer items-center px-5 text-sm font-medium">Evidence</summary>
                <div className="border-t p-5"><ScoreDetails job={job} c={cand} audience="candidate" /></div>
              </details>
            </>,
          },
        ]}
      />
      <BusinessPlaybook />
      <p className="text-xs text-muted-foreground">
        Scores use a balanced policy. Each employer may weigh things differently. AI only finds
        quotes from your resume; scores come from fixed, published rules.
      </p>
    </div>
  );
}
