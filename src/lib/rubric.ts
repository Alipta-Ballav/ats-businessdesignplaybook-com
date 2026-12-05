import { RUBRIC_VERSION } from "./scoring";

export const RUBRIC_RELEASED = "5 December 2026";

/** What changed in Rubric 2, in the words shown to users. Update with any future scoring change. */
export const RUBRIC_CHANGELOG: { id: string; title: string; change: string }[] = [
  {
    id: "reuse",
    title: "One line, counted fairly",
    change:
      "A resume line earns full credit for the skill it shows best, half credit for one more, and nothing beyond that. Add a separate example for each skill.",
  },
  {
    id: "ceiling",
    title: "Equal ceilings",
    change:
      "Your strongest evidence in a dimension sets its score, and other evidence adds a small bonus. Before, dimensions with more skills could not reach the same top score as the others.",
  },
  {
    id: "ai",
    title: "AI fluency counts 5% by default",
    change:
      "It was 10–15%. It counts more only when the job you paste asks for AI, and having no AI evidence is an optional suggestion unless the job asks.",
  },
  {
    id: "impact",
    title: "Impact needs a measured result",
    change:
      "A percentage, multiplier, money, audience size or time saved. A year, version or team size no longer counts, and a clear result without a number is Demonstrated.",
  },
  {
    id: "skills",
    title: "Skills lists are Claimed",
    change:
      "Lines in a Skills or Tools list show a capability but not its use, so they earn Claimed credit. A measured result on those lines still counts.",
  },
  {
    id: "level",
    title: "Years don't make a Director",
    change:
      "Years of experience alone now reach Staff / Principal at most. Manager and Director levels need a matching job title. You can always pick your level.",
  },
];

export const RUBRIC_LABEL = `Rubric ${RUBRIC_VERSION}`;
export const RUBRIC_CAVEAT =
  "Categories and weights are FutureTalent's own model. They have not been validated against employer hiring data.";
/** Direction of the change, measured on the synthetic golden resumes; shown so a rise is not mistaken for improvement in the resume. */
export const RUBRIC_DIRECTION =
  "On our test resumes most scores rose 4–10 points because of equal ceilings and the lower AI weight; resumes that repeat one line across skills can fall. A higher number here does not mean your resume improved.";
