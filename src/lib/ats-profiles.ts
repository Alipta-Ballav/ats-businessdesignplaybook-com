/** Public names for fixed illustrative screening profiles; internal legacy keys never appear in the UI. */
export const ATS_PROFILE_LABELS: Record<string, string> = {
  Workday: "Keyword-first screen",
  Greenhouse: "Structured evidence screen",
  Ashby: "Transferable-skills screen",
  Taleo: "Exact-match screen",
  iCIMS: "Structured-fields screen",
  SuccessFactors: "Literal-requirements screen",
  Lever: "Recruiter-context screen",
  BambooHR: "Balanced review screen",
};

export const atsProfileLabel = (key: string) => ATS_PROFILE_LABELS[key] ?? "Screening profile";
