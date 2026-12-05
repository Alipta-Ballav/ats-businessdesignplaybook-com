import {
  RUBRIC_CAVEAT,
  RUBRIC_CHANGELOG,
  RUBRIC_DIRECTION,
  RUBRIC_LABEL,
  RUBRIC_RELEASED,
} from "@/lib/rubric";

/** Collapsed by default so the score stays the main thing; opens on demand. */
export function RubricChangelog({ className = "" }: { className?: string }) {
  return (
    <details className={`group text-sm ${className}`}>
      <summary className="flex min-h-10 cursor-pointer items-center font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
        {RUBRIC_LABEL} · what changed · {RUBRIC_RELEASED}
      </summary>
      <ul className="mt-2 space-y-2">
        {RUBRIC_CHANGELOG.map((item) => (
          <li key={item.id} className="rounded-md border p-3">
            <p className="font-medium">{item.title}</p>
            <p className="mt-1 text-xs text-muted-foreground">{item.change}</p>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">
        {RUBRIC_DIRECTION} Your resume and evidence did not change; saved resumes are recalculated
        from the same evidence. {RUBRIC_CAVEAT}
      </p>
    </details>
  );
}
