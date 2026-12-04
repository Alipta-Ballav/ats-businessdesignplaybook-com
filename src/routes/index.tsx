import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, CheckCircle2, Gauge, Globe, Quote, Wand2, Layers, BookOpen, FileText, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TrustPillars } from "@/components/trust/Trust";
import { ATS_SYSTEMS, FTI_DIMENSIONS, LEVELS, LEVEL_WEIGHTS, LEVEL_EXAMPLES } from "@/lib/scoring";
import { atsProfileLabel } from "@/lib/ats-profiles";
import { FeatureTable } from "@/components/pricing/FeatureTable";
import { LAUNCH_BANNER, POWER_INR, POWER_DAYS, POWER_SCANS, PASS_DAYS, PASS_SCANS, LAUNCH_INR, REGULAR_INR } from "@/lib/plans";
import { CurrencyToggle, PriceTag, PriceNote } from "@/components/CurrencyToggle";

const TITLE = "Designer ATS & Multi-Resume Workspace — FutureTalent AI";
const DESC =
  "ATS checks for UX/product designers and design leaders. Get evidence-based scores, match a job description, improve resume bullets, and manage tailored resumes with Power Searcher.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const pillars = [
  {
    icon: Quote,
    t: "Verbatim evidence, not keyword spam",
    d: "Every score links to an exact line in your resume. Anything we can't quote doesn't count.",
  },
  {
    icon: Gauge,
    t: "Compare screening assumptions",
    d: "Explore eight fixed profiles, from exact-match to context-aware review. These are illustrative simulations, not external ATS integrations or employer predictions.",
  },
  {
    icon: Wand2,
    t: "Fix and rescore, line by line",
    d: "Turn vague bullets into proven impact with your own true details, then watch the score move.",
  },
];

const compare = [
  ["Audience", "Every job under the sun", "Built only for UX, product & design leaders"],
  ["Scoring", "Black-box AI score", "Every point tied to a verbatim quote from your resume"],
  [
    "Screening profiles",
    "One generic checklist",
    "8 illustrative profiles with fixed rules; no external ATS connection or vendor-specific claims",
  ],
  ["Fixes", '"Add more metrics"', "Rewrite a bullet with your real numbers, rescore live"],
  ["Export", "Broken layouts", "Clean Word and selectable-text PDF exports"],
  ["Price", "Often recurring", `1 free scan · ${LAUNCH_BANNER} · Power Searcher ₹${POWER_INR}`],
  ["Your data", "Policies vary", "Private saved resumes in your account; delete them when you choose"],
];

const examples = [
  {
    before: "Designed seamless wireframes and conducted user testing for the checkout flow.",
    after:
      "Redesigned checkout from 5 steps to 2 after testing with 24 users, lifting conversion 18% (₹2.1Cr annualised).",
    from: 54,
    to: 79,
    tag: "Business impact",
  },
  {
    before: "Responsible for the design system and helped teams stay consistent.",
    after:
      "Led design system adoption across 4 product squads, cutting UI defects 32% and shipping features 2 weeks faster.",
    from: 61,
    to: 84,
    tag: "Systems thinking",
  },
  {
    before: "Collaborated with stakeholders to deliver great user experiences.",
    after:
      "Partnered with PM and Eng leads to reprioritise the roadmap on research insights, reducing support tickets 40%.",
    from: 49,
    to: 76,
    tag: "Influence",
  },
];

function BeforeAfter() {
  const [i, setI] = useState(0);
  const [fixed, setFixed] = useState(false);
  const ex = examples[i] ?? examples[0];
  if (!ex) return null;
  return (
    <section className="w-full px-4 sm:px-6 lg:px-10">
      <p className="text-sm font-medium text-primary">See the difference</p>
      <h2 className="mt-2 max-w-2xl text-3xl">From craft-speak to commercial impact</h2>
      <div className="mt-6 inline-flex flex-wrap gap-1 rounded-lg border bg-secondary p-1">
        {examples.map((e, k) => (
          <button
            key={k}
            onClick={() => {
              setI(k);
              setFixed(false);
            }}
            className={`rounded-md px-3 py-1.5 text-sm transition ${k === i ? "bg-card shadow-sheet" : "text-muted-foreground hover:text-foreground"}`}
          >
            {e.tag}
          </button>
        ))}
      </div>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <div className="rounded-xl border bg-card p-6 shadow-sheet">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wide text-destructive">
              Before · vanity bullet
            </span>
            <span className="font-mono text-sm text-muted-foreground">{ex.from}</span>
          </div>
          <p className="mt-4 text-muted-foreground line-through decoration-destructive/40">
            {ex.before}
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            Flagged: describes activity, not outcome. A recruiter reads this as junior.
          </p>
        </div>
        <div
          className={`rounded-xl border p-6 shadow-sheet transition ${fixed ? "border-primary/50 bg-card" : "bg-secondary"}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wide text-success">
              After · evidence bullet
            </span>
            <span className="font-mono text-sm">
              {fixed ? (
                <span className="text-success">
                  {ex.to} (+{ex.to - ex.from})
                </span>
              ) : (
                "—"
              )}
            </span>
          </div>
          {fixed ? (
            <p className="mt-4">{ex.after}</p>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              Add your real numbers, we rewrite the line and rescore it instantly.
            </p>
          )}
          <Button
            size="sm"
            className="mt-5"
            variant={fixed ? "outline" : "default"}
            onClick={() => setFixed(!fixed)}
          >
            {fixed ? (
              "Show original"
            ) : (
              <>
                Apply & rescore <Wand2 />
              </>
            )}
          </Button>
        </div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Illustrative example. In the tool, rewrites only use facts you supply.
      </p>
    </section>
  );
}

const PROFILE_GROUPS = [
  {
    style: "legacy" as const,
    label: "Strict keyword assumptions",
    who: "Exact terms and formatting carry more weight",
    note: "A hypothetical strict reading of your evidence, not a vendor-specific parsing model.",
  },
  {
    style: "semantic" as const,
    label: "Context-aware assumptions",
    who: "Context and transferable evidence carry more weight",
    note: "A contrasting fixed rule set, not a claim about how any employer or ATS behaves.",
  },
];

function ScreeningProfiles() {
  return (
    <div>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        Explore eight fixed screening profiles and see how their assumptions change the same evidence.
        These are illustrative simulations, not real ATS connections or employer predictions.
      </p>
      <div className="mt-6 space-y-8">
        {PROFILE_GROUPS.map((g) => {
          const items = Object.entries(ATS_SYSTEMS).filter(([, s]) => s.style === g.style);
          return (
            <div key={g.label}>
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`h-2 w-2 rounded-full ${g.style === "legacy" ? "bg-destructive" : "bg-success"}`}
                  />
                  <h3 className="text-lg">{g.label}</h3>
                  <span className="font-mono text-xs text-muted-foreground">
                    {items.length} profiles
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{g.who}</p>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{g.note}</p>
              <div className="mt-4 grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2 lg:grid-cols-4">
                {items.map(([name, s]) => (
                  <div key={name} className="bg-card p-5">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">{atsProfileLabel(name)}</p>
                      <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                        {s.flexibility}/100
                      </span>
                    </div>
                    <div className="mt-3 h-1.5 rounded-full bg-muted">
                      <div
                        className={`h-1.5 rounded-full ${g.style === "legacy" ? "bg-destructive/70" : "bg-success/70"}`}
                        style={{ width: `${s.flexibility}%` }}
                      />
                    </div>
                    <p className="mt-3 text-xs text-muted-foreground">{s.how}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        Flexibility is our fixed setting for each illustrative profile: 0 favors exact-term matching,
        while 100 gives more credit to transferable evidence. It is not a vendor-published setting.
      </p>
    </div>
  );
}

function Landing() {
  const [lvl, setLvl] = useState(0);
  const [tab, setTab] = useState<"dims" | "level" | "ats">("dims");
  const cur = LEVELS[lvl] ?? "Senior Product Designer";
  const top = Object.entries(LEVEL_WEIGHTS[cur])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, w]) => ({ name: FTI_DIMENSIONS.find((d) => d.id === id)?.name ?? id, w }));
  const SAMPLE: Record<string, number> = {
    craft: 88,
    research: 76,
    product: 84,
    systems: 88,
    ai: 77,
    critical: 82,
    leadership: 81,
    learning: 78,
  };
  return (
    <div className="full-bleed -mt-8 space-y-12 pb-16">
      <section className="bg-hero px-4 pt-8 sm:px-6 lg:px-10 md:pt-12">
        <div className="grid w-full items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div className="space-y-4 md:space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              For UX / Product Designers & Design Leaders
            </span>
            <h1 className="text-4xl leading-[1.1] md:text-5xl">
              The ATS workspace <span className="text-gradient">for designers.</span>
            </h1>
            <p className="max-w-xl text-base text-muted-foreground md:text-lg">
              Check your design resume, match it to a job, and improve your bullets using your own facts.
              Keep a master resume and tailored role variants with Power Searcher.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="bg-gradient-primary shadow-glow">
                <Link to="/check" search={{ job: undefined }}>
                  Check my resume <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/pass">Explore passes</Link>
              </Button>
            </div>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span><b className="font-medium text-foreground">First audit free</b> · no signup · passes never auto-renew</span>
            </p>
          </div>
          <div className="min-w-0 rounded-lg border bg-card p-6 shadow-glow" role="region" aria-label="Sample UX Resume Audit">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-medium">Sample UX Resume Audit</h2>
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                Illustrative sample
              </span>
            </div>
            <div className="mt-5 flex items-center gap-6">
              <div
                className="grid h-28 w-28 shrink-0 place-items-center rounded-full"
                style={{ background: "conic-gradient(var(--primary) 295deg, var(--muted) 0)" }}
              >
                <div className="grid h-[92px] w-[92px] place-items-center rounded-full bg-card">
                  <span className="font-mono text-2xl">82</span>
                </div>
              </div>
              <div className="flex-1 text-sm">
                <p className="font-medium">Overall design score</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Weighted across 8 design dimensions for your level.
                </p>
              </div>
            </div>
            <div className="mt-5 grid gap-x-6 gap-y-2 sm:grid-cols-2">
              {FTI_DIMENSIONS.map((d) => {
                const v = SAMPLE[d.id] ?? 0;
                return (
                  <div key={d.id}>
                    <div className="flex items-start justify-between gap-2 text-xs">
                      <span className="min-w-0">{d.name}</span>
                      <span className="shrink-0 font-mono text-muted-foreground">{v}</span>
                    </div>
                    <div className="mt-1 h-1.5 rounded-full bg-muted">
                      <div
                        className="h-1.5 rounded-full bg-gradient-primary"
                        style={{ width: `${v}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <blockquote className="mt-5 border-l-2 border-primary pl-3 text-sm text-muted-foreground">
              “Led the design system migration across 4 product teams, cutting UI defects 32%.”
              <span className="mt-1 block text-xs">Example evidence · not a real candidate result</span>
            </blockquote>
          </div>
        </div>
      </section>

      <section className="w-full px-4 sm:px-6 lg:px-10" aria-labelledby="offerings-title">
        <p className="text-sm font-medium text-primary">From your first check to your next application</p>
        <h2 id="offerings-title" className="mt-2 text-3xl">One design career. Multiple opportunities.</h2>
        <div className="mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Target, title: "Check & match", tag: "First audit free", text: "An eight-dimension design score, evidence from your resume, and system-readability checks. Add a job description for a separate Role Fit score." },
            { icon: Wand2, title: "Improve & export", tag: "AI edits free · exports with a pass", text: "Fix priority gaps with your own facts, undo edits, then verify your final score and download clean Word or PDF files with a pass." },
            { icon: Layers, title: "Save & tailor resumes", tag: `Power Searcher · ₹${POWER_INR}`, text: "Save your master resume. Create named copies for different roles, switch between them, and keep each target job separate." },
            { icon: BookOpen, title: "Build your career story", tag: "Designer career resources", text: "Explore design bullet examples, evidence gaps for your next seniority level, and weekly breakdowns of public design job postings." },
          ].map(({ icon: Icon, title, tag, text }) => (
            <div key={title} className="border-t-2 border-primary/30 pt-5">
              <Icon className="h-6 w-6 text-primary" />
              <h3 className="mt-4 text-xl">{title}</h3>
              <p className="mt-2 text-xs font-medium text-primary">{tag}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-3 border-y py-4 text-sm">
          <FileText className="h-5 w-5 text-primary" />
          <span>One master resume with an account. Multiple role variants with an active Power Searcher Pass.</span>
          <Button asChild variant="link" className="px-0"><Link to="/my-resumes">My resumes <ArrowRight /></Link></Button>
        </div>
      </section>

      <TrustPillars />

      <section className="w-full px-4 sm:px-6 lg:px-10">
        <p className="text-center text-sm font-medium text-primary">Honest pricing</p>
        <h2 className="mt-2 text-center text-3xl md:text-4xl">Know what's free before you start</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-muted-foreground">
          One free audit, no account. Paid passes are one-time — each ends on its own date and never
          charges you again.
        </p>
        <div className="mt-5 flex flex-col items-center gap-1.5">
          <CurrencyToggle />
          <p className="text-xs text-muted-foreground">Indian &amp; international cards accepted. Charged in INR; USD is an estimate.</p>
        </div>
        <div className="mt-10 grid items-start gap-5 md:grid-cols-3">
          <div className="rounded-2xl border bg-card p-6">
            <p className="text-sm text-muted-foreground">Free audit</p>
            <p className="mt-1 font-mono text-4xl">₹0</p>
            <ul className="mt-5 space-y-2 text-sm">
              {[
                "Full 8-dimension design score",
                "System readability and plain-text checks",
                "Seniority level check",
                "All recommendations + free AI rewrites",
                "Live estimated score as you edit",
              ].map((t) => (
                <li key={t} className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs text-muted-foreground">No account or card needed.</p>
            <Button asChild variant="outline" className="mt-4 w-full">
              <Link to="/check" search={{ job: undefined }}>
                Start free audit
              </Link>
            </Button>
          </div>
          <div className="rounded-2xl border-2 border-primary bg-card p-6 shadow-glow">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">30-Day Job Hunt Pass</p>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                Pay only when ready
              </span>
            </div>
            <p className="mt-1 font-mono text-4xl">
              <PriceTag inr={LAUNCH_INR} strikeInr={REGULAR_INR} />{" "}
              <span className="text-sm text-muted-foreground">one-time</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground"><PriceNote inr={LAUNCH_INR} /></p>
            <p className="mt-1 text-xs font-semibold text-primary">{LAUNCH_BANNER}</p>
            <ul className="mt-5 space-y-2 text-sm">
              {[
                `${PASS_SCANS} verified scores in ${PASS_DAYS} days (new resumes or after edits)`,
                "Download ATS-clean Word (.docx) and PDF",
                "Free live estimated score while you edit",
                "UPI + Indian & international cards · no auto-renewal",
              ].map((t) => (
                <li key={t} className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs text-muted-foreground">
              You'll only be asked to pay when you rescore, download or run a 2nd scan.
            </p>
            <Button asChild className="mt-4 w-full bg-gradient-primary shadow-glow">
              <Link to="/pass">
                Get the pass <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="rounded-2xl border bg-card p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {POWER_DAYS}-Day Power Searcher Pass
              </p>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                Multiple role variants
              </span>
            </div>
            <p className="mt-1 font-mono text-4xl">
              <PriceTag inr={POWER_INR} /> <span className="text-sm text-muted-foreground">one-time</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground"><PriceNote inr={POWER_INR} /></p>
            <p className="mt-1 text-xs font-semibold text-primary">
              {POWER_SCANS} verified scores · {POWER_DAYS} days · no auto-renewal
            </p>
            <ul className="mt-5 space-y-2 text-sm">
              {[
                `${POWER_SCANS} verified scores in ${POWER_DAYS} days (new resumes or after edits)`,
                "Master resume + named role variants",
                "Tailor and rescore for many job posts",
                "Download ATS-clean Word (.docx) and PDF",
                "UPI + Indian & international cards · no auto-renewal",
              ].map((t) => (
                <li key={t} className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs text-muted-foreground">
              For designers applying to several companies at once. Passes stack: buy again and your
              remaining scores add up.
            </p>
            <Button asChild variant="outline" className="mt-4 w-full">
              <Link to="/pass">
                Get the pass <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
        <div className="mt-8"><h3 className="mb-3 text-lg font-medium">Free vs paid, at a glance</h3><FeatureTable jobHuntInr={LAUNCH_INR} /></div>
        <div className="mt-8 text-center">
          <Button asChild size="lg" className="bg-gradient-primary shadow-glow">
            <Link to="/check" search={{ job: undefined }}>
              Try your free audit <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>

      <section className="w-full px-4 sm:px-6 lg:px-10">
        <p className="text-sm font-medium text-primary">Why standard ATS fails designers</p>
        <h2 className="mt-2 max-w-2xl text-3xl">Three things no keyword scanner does</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {pillars.map(({ icon: I, t, d }) => (
            <div
              key={t}
              className="border-t pt-6"
            >
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-accent text-accent-foreground">
                <I className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <BeforeAfter />

      <section className="w-full px-4 sm:px-6 lg:px-10">
        <p className="text-sm font-medium text-primary">How we score · fully transparent</p>
        <h2 className="mt-2 max-w-2xl text-3xl">No black box. Here's the exact rubric.</h2>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          Our eight dimensions cover competencies described in public design career frameworks.
          The groupings and weights are FutureTalent’s own model—not a universal ATS standard or a hiring prediction.
        </p>
        <details className="mt-3 border-b pb-3">
          <summary className="min-h-10 cursor-pointer py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
            Rubric sources & limitations
          </summary>
          <div className="mt-3 max-w-3xl space-y-3 text-sm text-muted-foreground">
            <ul className="space-y-2">
              <li><a className="font-medium text-primary underline underline-offset-4" href="https://handbook.gitlab.com/job-description-library/product/product-designer/" target="_blank" rel="noopener noreferrer">GitLab · Product Designer framework</a> — craft, research, business impact, systems, strategic judgment, collaboration and role-specific AI understanding.</li>
              <li><a className="font-medium text-primary underline underline-offset-4" href="https://www.intercom.com/blog/product-design-job-levels" target="_blank" rel="noopener noreferrer">Intercom · Product design job levels (2021)</a> — research, prototyping, commercial thinking and leadership.</li>
              <li><a className="font-medium text-primary underline underline-offset-4" href="https://ddat-capability-framework.service.gov.uk/role/interaction-designer" target="_blank" rel="noopener noreferrer">UK Government · Interaction designer framework</a> — inclusive design, evidence-based decisions, strategy, collaboration, iteration and leadership.</li>
            </ul>
            <p>Learning and innovation map to experimentation and iterative practice; these sources do not prescribe our exact eight categories or percentages. AI fluency is role-dependent, not a requirement for every design job; its current 10–15% level weighting is our model choice, not an industry-validated standard.</p>
            <p>We assess evidence written in your resume, not your full ability or portfolio quality. AI extracts evidence; fixed rules calculate scores. Missing evidence does not prove missing ability.</p>
            <p className="text-xs">Sources reviewed 4 December 2026 · Global framework comparison, not an India-specific hiring validation.</p>
          </div>
        </details>
        <div className="mt-6 inline-flex flex-wrap gap-1 rounded-lg border bg-secondary p-1">
          {(
            [
              ["dims", "8 design dimensions"],
              ["level", "Weighted for your level"],
              ["ats", "8 screening profiles"],
            ] as const
          ).map(([k, l]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`rounded-md px-3 py-1.5 text-sm transition ${tab === k ? "bg-card shadow-sheet" : "text-muted-foreground hover:text-foreground"}`}
            >
              {l}
            </button>
          ))}
        </div>
        {tab === "dims" && (
          <div className="mt-6 grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {FTI_DIMENSIONS.map((d, i) => (
              <div key={d.id} className="bg-card p-5">
                <p className="font-mono text-xs text-muted-foreground">
                  0{i + 1} · {d.weight}%
                </p>
                <p className="mt-2 font-medium">{d.name}</p>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {d.skills.slice(0, 4).join(" · ")} +{d.skills.length - 4} more
                </p>
              </div>
            ))}
          </div>
        )}
        {tab === "level" && (
          <div>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              We read your years and latest title from the CV — no form to fill. Then the 8
              dimensions are weighted for that level. You can switch to the level you're aiming for.
            </p>
            <div className="mt-8 inline-flex flex-wrap gap-1 rounded-lg border bg-secondary p-1">
              {LEVELS.map((l, i) => (
                <button
                  key={l}
                  onClick={() => setLvl(i)}
                  className={`rounded-md px-3 py-1.5 text-sm transition ${i === lvl ? "bg-card shadow-sheet" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {l}
                </button>
              ))}
            </div>
            <div className="mt-5 grid gap-5 rounded-xl border bg-card p-6 shadow-sheet md:grid-cols-2">
              <div>
                <p className="text-sm font-medium">What matters most at this level</p>
                <div className="mt-3 space-y-2">
                  {top.map((t) => (
                    <div key={t.name}>
                      <div className="flex justify-between text-sm">
                        <span>{t.name}</span>
                        <span className="font-mono text-muted-foreground">{t.w}%</span>
                      </div>
                      <div className="mt-1 h-1.5 rounded-full bg-muted">
                        <div
                          className="h-1.5 rounded-full bg-gradient-primary"
                          style={{ width: `${t.w * 3}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium">A line recruiters expect to see</p>
                <blockquote className="mt-3 border-l-2 border-primary pl-3 text-sm text-muted-foreground">
                  “{LEVEL_EXAMPLES[cur]}”
                </blockquote>
              </div>
            </div>
          </div>
        )}
        {tab === "ats" && <ScreeningProfiles />}
      </section>


      <section className="w-full px-4 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-6 shadow-sheet">
          <div>
            <p className="text-sm font-medium text-primary">Keep coming back</p>
            <p className="mt-1 text-muted-foreground">
              Swipe file, next-level audit, weekly role teardowns and saved resume versions.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["/swipe-file", "Swipe file"],
                ["/promotion", "Next-level audit"],
                ["/teardowns", "Teardowns"],
              ] as const
            ).map(([to, l]) => (
              <Button key={to} asChild variant="outline" size="sm">
                <Link to={to}>{l}</Link>
              </Button>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full px-4 sm:px-6 lg:px-10">
        <div className="rounded-2xl bg-gradient-primary p-12 text-center text-primary-foreground shadow-glow">
          <h2 className="text-3xl md:text-4xl">Audit your UX resume in 60 seconds</h2>
          <p className="mx-auto mt-3 max-w-lg opacity-90">
            Private, explainable and grounded in your own words.
          </p>
          <Button asChild size="lg" variant="secondary" className="mt-6">
            <Link to="/check" search={{ job: undefined }}>
              Start free audit <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
