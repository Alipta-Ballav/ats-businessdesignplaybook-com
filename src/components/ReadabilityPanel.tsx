import { formatRisks, parserView } from "@/lib/scoring";

/** Real text-readability checks plus the plain-text view; no simulated ATS profiles. */
export function ReadabilityPanel({ resume }: { resume: string }) {
  const risks = formatRisks(resume);
  return (
    <section className="space-y-6 rounded-xl border bg-card p-5">
      <div>
        <h2 className="text-base font-semibold">Can hiring software read your file?</h2>
        <p className="mt-1 text-sm text-muted-foreground">Checks on extracted text, not a guarantee of compatibility with an employer’s system.</p>
      </div>
      {risks.length ? (
        <ul className="divide-y">
          {risks.map((risk) => <li key={risk.issue} className="py-4">
            <p className="text-sm font-medium">{risk.issue}</p>
            <p className="mt-1 text-sm text-muted-foreground">{risk.fix}</p>
          </li>)}
        </ul>
      ) : <p className="text-sm text-success">No text parsing risks detected.</p>}
      <details className="border-t pt-3">
        <summary className="flex min-h-10 cursor-pointer items-center text-sm font-medium">What hiring software sees (plain text)</summary>
        <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-md bg-muted p-4 font-mono text-xs">{parserView(resume)}</pre>
      </details>
    </section>
  );
}
