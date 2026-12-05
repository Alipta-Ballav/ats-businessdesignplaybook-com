import { JobDiagnostics } from "@/components/JobDiagnostics";
import { Button } from "@/components/ui/button";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { clearGuestScan, loadGuestScan, saveGuestScan } from "@/lib/guest-scan";
import { stageEditorHandoff } from "@/lib/editor-session";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { q, must, scanToPair } from "@/lib/db";
import { cachedExtraction, extractionKey, rememberExtraction } from "@/lib/extraction-cache";
import { readResume } from "@/lib/evaluate.functions";
import { evaluate } from "@/lib/scoring";
import { ResumeInput } from "@/components/ResumeInput";
import { CheckJourneyNavigation } from "@/components/CheckJourney";
import { HowItWorks } from "@/components/HowItWorks";
import { Tabs } from "@/components/ui/tabs";
import { Card, StatusBadge } from "@/components/ui-bits";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2, ArrowRight, CheckCircle2, Loader2, ScanText, Target } from "lucide-react";
import { PaywallModal } from "@/components/PaywallModal";
import { usePro, usePassAllowance, notifyProChanged } from "@/lib/pro";
import { PASS_MATCHES, POWER_MATCHES } from "@/lib/plans";

export const Route = createFileRoute("/_authenticated/candidate/")({
  validateSearch: (s: Record<string, unknown>): { job?: string | undefined } => ({
    job: typeof s["job"] === "string" ? s["job"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Check your product & UX resume — FutureTalent AI" },
      {
        name: "description",
        content: "See how your resume scores for a role and exactly what to improve.",
      },
      { property: "og:title", content: "Check my resume — FutureTalent AI" },
      { property: "og:description", content: "Evidence-based resume scoring with fix-it tips." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CandidateHome,
});
const input = "w-full rounded-md border bg-background px-3 py-2 text-sm";

function CandidateHome() {
  const { job: jobParam } = Route.useSearch();
  const nav = useNavigate();
  const { data: me } = useQuery(q.me());
  const { data: scans = [] } = useQuery({ ...q.scans(me?.id ?? ""), enabled: !!me });
  const { data: picked } = useQuery({ ...q.job(jobParam ?? ""), enabled: !!jobParam });
  const [mode, setMode] = useState<"profile" | "role">("profile");
  const [title, setTitle] = useState("");
  const [jd, setJd] = useState("");
  const [resume, setResume] = useState("");
  const [busy, setBusy] = useState(false);
  const read = useServerFn(readResume);
  const qc = useQueryClient();
  const removeScan = async (id: string) => {
    if (!confirm("Delete this check permanently?")) return;
    const { error } = await supabase.from("scans").delete().eq("id", id);
    if (error) {
      toast.error("Couldn't delete this check");
      return;
    }
    toast.success("Check deleted");
    qc.invalidateQueries({ queryKey: ["scans"] });
  };
  const imported = useRef(false);
  useEffect(() => {
    const g = loadGuestScan();
    if (!me || !g || imported.current) return;
    imported.current = true;
    saveGuestScan(g);
    const id = g.id;
    if (!id) { imported.current = false; return; }
    supabase
      .from("scans")
      .insert({
        id,
        user_id: me.id,
        job_id: g.jobId,
        job_title: g.jobTitle,
        job_description: g.jobDescription,
        mandatory: g.evidence.requirements,
        resume_text: g.resume,
        evidence: g.evidence as never,
      })
      .select("id")
      .single()
      .then(async ({ data, error }) => {
        if (error?.code === "23505") {
          const existing = await supabase.from("scans").select("id").eq("id", id).eq("user_id", me.id).single();
          data = existing.data;
          error = existing.error;
        }
        if (error || !data) {
          imported.current = false;
          toast.error("Couldn't save your earlier report");
          return;
        }
        if (g.editor) stageEditorHandoff(data.id, g.editor);
        clearGuestScan();
        void qc.invalidateQueries({ queryKey: ["scans"] });
        toast.success("Your report was saved to your account");
        nav({ to: "/candidate/scans/$scanId", params: { scanId: data.id } });
      });
  }, [me]);
  useEffect(() => {
    if (picked) {
      setMode("role");
      setTitle(picked.job.title);
      setJd(picked.job.description);
    }
  }, [picked]);
  useEffect(() => {
    if (!resume && scans[0]) setResume(scans[0].resume_text);
  }, [scans]);

  const pro = usePro();
  const [wall, setWall] = useState(false);
  const matchesLeft = usePassAllowance("job_match");
  const run = async () => {
    if (!me) return;
    setBusy(true);
    try {
      const reqs = mode === "profile" ? [] : (picked?.job.mandatory ?? []);
      const jobTitle = mode === "profile" ? "Future Talent Index" : title;
      const jobDescription = mode === "profile" ? "" : jd;
      const key = mode === "profile" ? await extractionKey(resume) : null;
      const cached = key ? cachedExtraction(key) : null;
      const ex = cached ?? (await read({ data: { resume, jobTitle, jobDescription, requirements: reqs } }));
      if (key && !cached) rememberExtraction(key, ex);
      if (cached) toast("Using the evidence already read from this exact resume, so your score stays the same.");
      const r = must(
        await supabase
          .from("scans")
          .insert({
            user_id: me.id,
            job_id: mode === "profile" ? null : (picked?.job.id ?? null),
            job_title: jobTitle,
            job_description: jobDescription,
            mandatory: ex.requirements,
            resume_text: resume,
            evidence: ex,
          })
          .select("id")
          .single(),
      );
      if (!r) throw new Error("The report could not be saved. Please try again.");
      if (mode !== "profile") notifyProChanged();
      nav({ to: "/candidate/scans/$scanId", params: { scanId: r.id } });
    } catch (e) {
      toast.error((e as Error).message);
      setBusy(false);
    }
  };
  return (
    <div className="space-y-8">
      <div className="w-full space-y-3 sm:space-y-5">
        <header className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-2xl sm:text-3xl">Check your resume for a product or UX role</h1>
            <span className="flex items-center gap-1.5 text-xs text-success">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Only evidence found in your resume
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            See what your resume proves, what is missing, and which bullets to improve first.
          </p>
        </header>
        <details className="rounded-xl border bg-card">
          <summary className="flex min-h-12 cursor-pointer items-center px-4 text-sm font-medium">
            See how checking, improving, scoring and downloading work
          </summary>
          <div className="border-t p-4"><HowItWorks compact /></div>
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
            onClick={() => (pro && matchesLeft !== 0 ? setMode("role") : setWall(true))}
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
                Upload a text-based PDF or Word file, or paste the full resume text.
              </p>
            </div>
            <ResumeInput value={resume} onChange={setResume} compact />
          </section>
          {mode === "role" && (
            <section className="min-w-0 space-y-3 sm:border-l sm:pl-5">
              <div className="space-y-0.5">
                <h2 className="text-sm font-semibold">Target job description</h2>
                <p className="text-xs text-muted-foreground">
                  Paste the full posting. We compare its requirements with verbatim evidence in your resume.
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
                className={`${input} h-24 resize-none sm:h-28`}
                value={jd}
                onChange={(e) => setJd(e.target.value)}
                placeholder="Paste the job description…"
              />
              <JobDiagnostics title={title} description={jd} />
            </section>
          )}
        </div>
        <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="text-xs font-medium">
              Free: your first check, recommendations, AI rewrites and edits
            </p>
            <p className="text-xs text-muted-foreground">
              Pass: new checks after the first, job-post matching, a fresh edited score and downloads
            </p>
          </div>
          <Button
            size="lg"
            disabled={
              busy ||
              !(
                resume.trim().length >= 80 &&
                (mode === "profile" || (title.trim() && jd.trim().length >= 40))
              )
            }
            onClick={run}
            className="w-full shrink-0 sm:w-auto"
          >
            {busy ? <Loader2 className="animate-spin" /> : <ArrowRight />}
            {busy ? "Reading your resume…" : mode === "role" ? "Check this job match · uses 1 match" : "Check my resume free"}
          </Button>
        </div>
        {busy && (
          <p role="status" className="text-xs text-muted-foreground">
            Checking your evidence. This usually takes about 30 seconds.
          </p>
        )}
        <PaywallModal
          open={wall}
          onOpenChange={setWall}
          reason={`Matching your resume to a job description is part of a pass: ${PASS_MATCHES} job matches with the Job Hunt Pass, ${POWER_MATCHES} with the Power Searcher Pass. Your free profile audit stays free.`}
        />
      </div>
      {scans.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-xl">Your past checks</h2>
          {scans.map((s) => {
            const { job, cand } = scanToPair(s);
            const ev = evaluate(job, cand);
            return (
              <div key={s.id} className="flex items-center gap-2">
                <Link
                  to="/candidate/scans/$scanId"
                  params={{ scanId: s.id }}
                  className="block flex-1"
                >
                  <Card className="flex flex-wrap items-center justify-between gap-3 hover:border-primary">
                    <div>
                      <p className="font-medium">{s.job_title}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(s.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={ev.status} />
                      <span className="font-mono text-xl">{ev.composite ?? "—"}</span>
                    </div>
                  </Card>
                </Link>
                <button
                  aria-label={`Delete check ${s.job_title}`}
                  onClick={() => removeScan(s.id)}
                  className="rounded-md border p-2 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
