import { JobDiagnostics } from "@/components/JobDiagnostics";
import { LiveEditor } from "@/components/LiveEditor";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { q } from "@/lib/db";
import { cachedExtraction, extractionKey, rememberExtraction } from "@/lib/extraction-cache";
import { readResume, readResumeGuest } from "@/lib/evaluate.functions";
import { formatRisks, type Candidate, type Job } from "@/lib/scoring";
import { clearGuestScan, loadGuestScan, saveGuestEditor, saveGuestScan, type GuestScan } from "@/lib/guest-scan";
import { ResumeInput } from "@/components/ResumeInput";
import { ScoreDetails, ScoreHeader } from "@/components/ScoreReport";
import { Card } from "@/components/ui-bits";
import { ReadabilityPanel } from "@/components/ReadabilityPanel";
import { FtiReport } from "@/components/FtiReport";
import { ReportTabs } from "@/components/ReportTabs";
import { CheckJourneyNavigation } from "@/components/CheckJourney";
import { Tabs } from "@/components/ui/tabs";
import { QuickVerdict } from "@/components/QuickVerdict";
import { BusinessPlaybook } from "@/components/BusinessPlaybook";
import { NewCheckButton } from "@/components/NewCheckButton";
import { PaywallModal } from "@/components/PaywallModal";
import { usePro, usePassAllowance, notifyProChanged } from "@/lib/pro";
import { PASS_MATCHES, POWER_MATCHES, LAUNCH_INR } from "@/lib/plans";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, Loader2, ScanText, Target } from "lucide-react";
import { HowItWorks } from "@/components/HowItWorks";

export const Route = createFileRoute("/check")({
  validateSearch: (s: Record<string, unknown>): { job?: string | undefined } => ({
    job: typeof s["job"] === "string" ? s["job"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Free product & UX resume evidence check — FutureTalent AI" },
      {
        name: "description",
        content:
          `Check a product or UX resume for missing evidence, file readability and concrete ways to improve. First check and edits are free; passes start at ₹${LAUNCH_INR}.`,
      },
      { property: "og:title", content: "Free product & UX resume evidence check — FutureTalent AI" },
      {
        property: "og:description",
        content: "See your fit score and what to fix — no account required.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CheckPage,
});
const input = "w-full rounded-md border bg-background px-3 py-2 text-sm";

function toPair(g: GuestScan): { job: Job; cand: Candidate } {
  const e = g.evidence;
  const job: Job = {
    id: g.jobId ?? "guest",
    title: g.jobTitle,
    func: "",
    seniority: "",
    description: g.jobDescription,
    flexibility: 50,
    preset: "Balanced Match",
    weights: { JR: 30, FR: 40, HP: 30 },
    mandatory: e.requirements,
    preferred: [],
    createdAt: g.createdAt,
  };
  return {
    job,
    cand: {
      id: "guest",
      jobId: job.id,
      name: e.name,
      role: e.role,
      years: e.years,
      domain: e.domain,
      mandatory: e.mandatory,
      competencies: e.competencies,
    },
  };
}

function CheckPage() {
  const { job: jobParam } = Route.useSearch();
  const { data: picked } = useQuery({ ...q.job(jobParam ?? ""), enabled: !!jobParam });
  const [title, setTitle] = useState("");
  const [jd, setJd] = useState("");
  const [resume, setResume] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"profile" | "role">("profile");
  const [result, setResult] = useState<GuestScan | null>(null);
  const [verified, setVerified] = useState<Candidate | null>(null);
  useEffect(() => setVerified(null), [result]);
  const read = useServerFn(readResumeGuest);
  const readMatch = useServerFn(readResume);
  const matchesLeft = usePassAllowance("job_match");
  const [matchWall, setMatchWall] = useState(false);
  const pro = usePro();
  useEffect(() => {
    // Job matching is a pass feature: prefill always, switch mode only for pass holders.
    if (picked) {
      if (pro) setMode("role");
      setTitle(picked.job.title);
      setJd(picked.job.description);
    }
  }, [picked, pro]);
  useEffect(() => {
    // Never show a previous resume on arrival; offer it behind an explicit prompt.
    try { localStorage.removeItem("ft-guest-scan"); } catch { /* blocked storage */ }
    const saved = loadGuestScan();
    if (saved && (!jobParam || saved.jobId === jobParam)) setPending(saved);
  }, []);
  const [pending, setPending] = useState<GuestScan | null>(null);
  const resumePending = () => {
    if (!pending) return;
    setResult(pending);
    setResume(pending.resume);
    setTitle(pending.jobTitle);
    setJd(pending.jobDescription);
    setMode(pending.jobDescription.trim() ? "role" : "profile");
    setPending(null);
  };
  const discardPending = () => { clearGuestScan(); setPending(null); };

  const run = async () => {
    // The first check and edits are free; paid actions are enforced by the server.
    setBusy(true);
    try {
      const prof = mode === "profile";
      const jt = prof ? "Future Talent Index" : title,
        jdesc = prof ? "" : jd;
      window.__lovableEvents?.track?.("project.scan_started", {
        mode: prof ? "generic" : "job_target",
      });
      const key = prof ? await extractionKey(resume) : null;
      const cached = key ? cachedExtraction(key) : null;
      const ev =
        cached ??
        (await (prof ? read : readMatch)({
          data: {
            resume,
            jobTitle: jt,
            jobDescription: jdesc,
            requirements: prof ? [] : (picked?.job.mandatory ?? []),
          },
        }));
      if (key && !cached) rememberExtraction(key, ev);
      if (cached) toast("Using the evidence already read from this exact resume, so your score stays the same.");
      const g: GuestScan = {
        jobId: prof ? null : (picked?.job.id ?? null),
        jobTitle: jt,
        jobDescription: jdesc,
        resume,
        evidence: ev,
        createdAt: new Date().toISOString(),
      };
      saveGuestScan(g);
      if (!prof) notifyProChanged();
      setResult(g);
      window.__lovableEvents?.track?.("project.report_opened", {
        mode: prof ? "generic" : "job_target",
        audience: "candidate",
        competencies: Object.keys(ev.competencies).length,
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      toast.error((e as Error).message);
    }
    setBusy(false);
  };

  if (result) {
    const { job, cand } = toPair(result);
    const current = verified ?? cand;
    const roleMode = !!result.jobDescription.trim();
    const risks = formatRisks(result.resume);
    return (
      <div className="w-full space-y-4">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold">Resume check</h1>
            <p className="mt-0.5 break-words text-xs text-muted-foreground">
              {roleMode ? result.jobTitle : current.name || "Your design resume"}
            </p>
          </div>
          <NewCheckButton onConfirm={() => {
            clearGuestScan(); setVerified(null); setResult(null); setResume(""); setTitle(""); setJd("");
            window.scrollTo({ top: 0 });
          }} />
        </header>
        <ReportTabs journey upload={<div className="space-y-4">
          <h2 className="text-lg font-semibold">Your uploaded resume</h2>
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-md border bg-muted/30 p-4 text-sm">{result.resume}</pre>
          <NewCheckButton label="Replace resume" onConfirm={() => {
            clearGuestScan(); setVerified(null); setResult(null); setResume(""); setTitle(""); setJd("");
            window.scrollTo({ top: 0 });
          }} />
        </div>} tabs={[
          {
            id: "profile", label: "Score & 8 rubrics",
            content: <>
              <QuickVerdict c={current} risks={risks.length} />
              <details className="group rounded-xl border bg-card">
                <summary className="flex min-h-12 cursor-pointer items-center px-5 text-sm font-medium">See the full 8-dimension breakdown</summary>
                <div className="space-y-6 border-t p-5">
                  <FtiReport c={current} jobText={result.jobDescription} fixLabel="Next: improve these evidence gaps" />
                  {roleMode && <details className="border-t pt-3">
                    <summary className="flex min-h-10 cursor-pointer items-center text-sm font-medium">Role fit evidence</summary>
                    <ScoreHeader job={job} c={cand} />
                    <ScoreDetails job={job} c={cand} audience="candidate" />
                  </details>}
                </div>
              </details>
            </>,
          },
          {
            id: "fix", label: "Live fix & edit",
            content: <LiveEditor compact key={result.createdAt} job={job} cand={cand} resume={result.resume} onRescored={setVerified} initialSession={result.editor} onSessionChange={(state) => saveGuestEditor(result.createdAt, state)} />,
          },
          {
            id: "readability", label: "System readability",
            content: <>
              <ReadabilityPanel resume={result.resume} />
              {roleMode && <details className="rounded-xl border bg-card">
                <summary className="flex min-h-12 cursor-pointer items-center px-5 text-sm font-medium">Job description analysis</summary>
                <div className="border-t p-5"><JobDiagnostics title={result.jobTitle} description={result.jobDescription} /></div>
              </details>}
            </>,
          },
        ]} />
        <BusinessPlaybook />
      </div>
    );
  }
  const ready =
    resume.trim().length >= 80 && (mode === "profile" || (title.trim() && jd.trim().length >= 40));
  return (
    <div className="w-full space-y-3 sm:space-y-5">
      {pending && (
        <div role="status" className="grid grid-cols-1 gap-2 rounded-xl border bg-card p-3 sm:flex sm:items-center sm:justify-between">
          <p className="min-w-0 text-sm">You have an unsaved resume check from this session ({minutesAgo(pending.createdAt)}).</p>
          <div className="flex shrink-0 gap-2">
            <Button size="sm" className="h-10" onClick={resumePending}>Resume check</Button>
            <Button size="sm" variant="outline" className="h-10" onClick={discardPending}>Discard</Button>
          </div>
        </div>
      )}
      <header className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl sm:text-3xl">Check your resume for a product or UX role</h1>
          <span className="flex items-center gap-1.5 text-xs text-success">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Only evidence found in your resume
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          Get a private evidence check, the biggest gaps to fix, and editable bullets based on your real experience.
        </p>
      </header>

      <details className="rounded-xl border bg-card">
        <summary className="flex min-h-12 cursor-pointer items-center px-4 text-sm font-medium">
          New here? See how the check, edits, pass and downloads work
        </summary>
        <div className="border-t p-4">
          <HowItWorks compact />
        </div>
      </details>

      <Tabs value="upload"><CheckJourneyNavigation /></Tabs>

      <div
        role="group"
        aria-label="Choose what to check"
        className="inline-flex max-w-full gap-1 rounded-lg border bg-secondary p-1"
      >
        <Button
          size="sm"
          variant={mode === "profile" ? "outline" : "ghost"}
          aria-pressed={mode === "profile"}
          onClick={() => setMode("profile")}
          className="text-xs sm:text-sm"
        >
          <ScanText />
          Check my resume
        </Button>
        <Button
          size="sm"
          variant={mode === "role" ? "outline" : "ghost"}
          aria-pressed={mode === "role"}
          onClick={() => (pro && matchesLeft !== 0 ? setMode("role") : setMatchWall(true))}
          className="text-xs sm:text-sm"
        >
          <Target />
          Check against a job post
          <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
            {!pro ? "Pass" : matchesLeft === undefined ? "…" : matchesLeft === null ? "Pass" : `${matchesLeft} left`}
          </span>
        </Button>
      </div>

      <div
        className={`grid gap-3 border-y py-3 sm:gap-5 sm:py-5 ${mode === "role" ? "sm:grid-cols-2" : ""}`}
      >
        <section className="min-w-0 space-y-3">
          <div className="space-y-0.5">
            <h2 className="text-sm font-semibold">Your resume</h2>
            <p className="text-xs text-muted-foreground">
              Upload a text-based PDF or Word file, or paste the full text. The check is free and does not need an account.
            </p>
          </div>
          <ResumeInput value={resume} onChange={setResume} compact />
        </section>
        {mode === "role" && (
          <section className="min-w-0 space-y-3 sm:border-l sm:pl-5">
            <div className="space-y-0.5">
              <h2 className="text-sm font-semibold">Target job description</h2>
              <p className="text-xs text-muted-foreground">
                Paste the full posting. We compare its requirements with the evidence in your resume and show covered or missing requirements.
              </p>
            </div>
            <input
              aria-label="Job title"
              className={input}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Job title · e.g. Senior Product Designer"
            />
            <textarea
              aria-label="Job description"
              className={`${input} h-24 resize-none focus:outline-none focus:ring-1 focus:ring-ring sm:h-28`}
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              placeholder="Paste the job description…"
            />
          </section>
        )}
      </div>

      <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <p className="text-xs font-medium">
            Free: first resume check, all recommendations, manual/AI edits and a live estimate
          </p>
          <p className="text-xs text-muted-foreground">
            Pass: job-post matching, a fresh score after edits, and Word/PDF downloads
          </p>
        </div>
        <Button
          size="lg"
          disabled={busy || !ready}
          onClick={run}
          className="w-full shrink-0 sm:w-auto"
        >
          {busy ? <Loader2 className="animate-spin" /> : <ArrowRight />}
          {busy ? "Reading your resume and finding evidence…" : mode === "role" ? "Check this job match · uses 1 match" : "Check my resume free"}
        </Button>
      </div>
      {busy && (
        <p role="status" className="text-xs text-muted-foreground">
          Reading your text, checking for verbatim evidence and calculating the report. This usually takes about 30 seconds.
        </p>
      )}
      <PaywallModal
        open={matchWall}
        onOpenChange={setMatchWall}
        reason={`Job-post matching is paid: it includes ${PASS_MATCHES} job matches with the Job Hunt Pass or ${POWER_MATCHES} with the Power Searcher Pass. Your first resume check and all edits remain free.`}
      />
    </div>
  );
}

function minutesAgo(iso: string) {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  return m < 1 ? "just now" : m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`;
}
