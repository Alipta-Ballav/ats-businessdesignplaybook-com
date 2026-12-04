import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { normalizeExtraction } from "./evidence";
import type { Requirement } from "./scoring";

export const JOB_MATCH_LOCKED = "Matching to a job description needs a Job Hunt or Power Searcher Pass with job matches left.";

type Input = {
  resume: string;
  jobTitle: string;
  jobDescription: string;
  requirements: Requirement[];
};

/** AI reads the resume and returns grounded evidence only. All scores are computed in scoring.ts. */
export const readResume = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: Input) => {
    if (typeof d?.resume !== "string" || d.resume.trim().length < 80)
      throw new Error("Paste the full resume text (at least a few lines).");
    if (typeof d.jobDescription !== "string" || typeof d.jobTitle !== "string")
      throw new Error("Missing job details.");
    return { ...d, requirements: Array.isArray(d.requirements) ? d.requirements : [] };
  })
  .handler(async ({ data, context }) => {
    // A job-description match is a paid pass feature: checked and recorded here, never in the browser.
    const isMatch = !!data.jobDescription.trim();
    let matchesLeft: number | null = null;
    if (isMatch) {
      const { serverAllowance } = await import("./entitlement.server");
      matchesLeft = await serverAllowance(context.supabase, context.userId, "job_match");
      if (matchesLeft === 0) throw new Error(JOB_MATCH_LOCKED);
    } else {
      const { checkFreeScanLimit } = await import("./rate-limit.server");
      await checkFreeScanLimit();
    }
    const { extractEvidence } = await import("./ai/extract.server");
    const raw = await extractEvidence(data);
    if (data.requirements.length) raw.requirements = data.requirements;
    const evidence = normalizeExtraction(raw, data.resume);
    if (isMatch && matchesLeft !== null)
      await context.supabase.from("pass_scans").insert({ user_id: context.userId, kind: "job_match" });
    return evidence;
  });

/** Guest version: no sign-in needed so job seekers see their report first. Size-capped to limit abuse. */
export const readResumeGuest = createServerFn({ method: "POST" })
  .inputValidator((d: Input) => {
    if (typeof d?.resume !== "string" || d.resume.trim().length < 80)
      throw new Error("Paste the full resume text (at least a few lines).");
    if (
      d.resume.length > 30000 ||
      typeof d.jobDescription !== "string" ||
      d.jobDescription.length > 10000 ||
      typeof d.jobTitle !== "string" ||
      d.jobTitle.length > 200
    )
      throw new Error("Resume or job details are too long.");
    if (d.jobDescription.trim()) throw new Error(JOB_MATCH_LOCKED);
    return {
      resume: d.resume,
      jobTitle: d.jobTitle,
      jobDescription: d.jobDescription,
      requirements: Array.isArray(d.requirements) ? d.requirements.slice(0, 12) : [],
    };
  })
  .handler(async ({ data }) => {
    const { checkFreeScanLimit } = await import("./rate-limit.server");
    await checkFreeScanLimit();
    const { extractEvidence } = await import("./ai/extract.server");
    const raw = await extractEvidence(data);
    if (data.requirements.length) raw.requirements = data.requirements;
    return normalizeExtraction(raw, data.resume);
  });

/** Paid "Verify final score": pass and remaining scans are checked here and usage is recorded here, never trusted from the browser. */
export const verifyRescore = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: Input) => {
    if (typeof d?.resume !== "string" || d.resume.trim().length < 80 || d.resume.length > 30000)
      throw new Error("Resume text is missing or too long.");
    if (typeof d.jobDescription !== "string" || d.jobDescription.length > 10000 || typeof d.jobTitle !== "string" || d.jobTitle.length > 200)
      throw new Error("Missing job details.");
    return { resume: d.resume, jobTitle: d.jobTitle, jobDescription: d.jobDescription, requirements: Array.isArray(d.requirements) ? d.requirements.slice(0, 12) : [] };
  })
  .handler(async ({ data, context }) => {
    const { serverAllowance } = await import("./entitlement.server");
    const left = await serverAllowance(context.supabase, context.userId);
    if (left === 0) throw new Error("A Job Hunt or Power Searcher Pass with scans left is needed to verify your score.");
    const { extractEvidence } = await import("./ai/extract.server");
    const raw = await extractEvidence(data);
    if (data.requirements.length) raw.requirements = data.requirements;
    const evidence = normalizeExtraction(raw, data.resume);
    if (left !== null) await context.supabase.from("pass_scans").insert({ user_id: context.userId });
    return { evidence, left: left === null ? null : left - 1 };
  });
