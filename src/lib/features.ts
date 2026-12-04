import { PASS_DAYS, PASS_MATCHES, PASS_SCANS, POWER_DAYS, POWER_MATCHES, POWER_SCANS, POWER_VARIANTS } from "@/lib/plans";

/** One source of truth for what is free vs paid, shown on home, pass page and checkout. */
export type FeatureCell = true | false | string;
export type FeatureRow = { label: string; free: FeatureCell; jobHunt: FeatureCell; power: FeatureCell; soon?: boolean };

export const FEATURE_ROWS: FeatureRow[] = [
  { label: "First resume check with 8-dimension score", free: true, jobHunt: true, power: true },
  { label: "All recommendations, with quotes from your resume", free: true, jobHunt: true, power: true },
  { label: "AI bullet rewrites and career interviewer", free: true, jobHunt: true, power: true },
  { label: "Save a master resume (free account)", free: true, jobHunt: true, power: true },
  { label: "Verified rescore after edits, or a new resume", free: false, jobHunt: `${PASS_SCANS} in ${PASS_DAYS} days`, power: `${POWER_SCANS} in ${POWER_DAYS} days` },
  { label: "Download Word (keeps your formatting) and clean ATS PDF", free: false, jobHunt: true, power: true },
  { label: "Saved role variants alongside your master", free: false, jobHunt: false, power: `Up to ${POWER_VARIANTS} variants` },
  { label: "Match against a job description", free: false, jobHunt: `${PASS_MATCHES} matches`, power: `${POWER_MATCHES} matches` },
  { label: "Your own scoring criteria", free: false, jobHunt: false, power: "Coming soon", soon: true },
];

/** Paid-action label shown on locked buttons before they are clicked. */
export const PAID_HINT = { rescore: "Part of Job Hunt Pass", download: "Part of Job Hunt Pass", variants: "Part of Power Searcher Pass" } as const;
