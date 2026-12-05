import { LAUNCH_INR } from "@/lib/plans";
import { Logo } from "@/components/Logo";
import { Link } from "@tanstack/react-router";
import { BadgeCheck, Cpu, CreditCard, GraduationCap, Lock, Quote, ShieldCheck } from "lucide-react";

export function PrivacySeal() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1">
        <Lock className="h-3.5 w-3.5 text-success" />
        Never sold or used to train AI
      </span>
      <span className="inline-flex items-center gap-1">
        <ShieldCheck className="h-3.5 w-3.5 text-success" />
        Resume file read in your browser
      </span>
      <Link to="/privacy" className="inline-flex min-h-10 items-center underline underline-offset-2 hover:text-foreground">
        Privacy pledge
      </Link>
    </div>
  );
}

export function PaymentPromise() {
  return (
    <div className="rounded-lg border bg-muted/30 p-3 text-xs text-muted-foreground">
      <p className="flex items-center gap-1.5 font-medium text-foreground">
        <CreditCard className="h-3.5 w-3.5 text-success" />
        No subscription. No auto-debit. Ever.
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {["UPI", "GPay", "PhonePe", "Paytm", "UPI QR", "Cards", "Netbanking"].map((m) => (
          <span key={m} className="rounded-full border bg-background px-2 py-0.5 text-[11px] font-medium text-foreground">
            {m}
          </span>
        ))}
      </div>
      <p className="mt-2">
        One-time payment via UPI, GPay, PhonePe or card on Razorpay secure checkout. Your pass simply
        ends after 30 or 60 days, depending on the pass you pick.{" "}
        <Link to="/refund" className="underline">
          Refund policy
        </Link>
      </p>
    </div>
  );
}

const PILLARS = [
  {
    icon: Lock,
    fear: "“Is my NDA work safe?”",
    title: "Designer Privacy Pledge",
    body: "Your resume is sent through the configured AI gateway only to extract resume evidence. It is not sold or used to train AI; delete saved data any time.",
  },
  {
    icon: GraduationCap,
    fear: "“Who wrote this rubric?”",
    title: "Built for design evidence",
    body: "Created by Design Shots for product and UX work, using public design career frameworks and an explicitly published, product-specific rubric.",
  },
  {
    icon: Quote,
    fear: "“Is the score made up?”",
    title: "Verbatim Truth Standard",
    body: "Every point quotes your exact words. If we can't find it in your resume, it doesn't count. The same evidence always gives the same score.",
  },
  {
    icon: Cpu,
    fear: "“Which AI reads my resume?”",
    title: "OpenAI GPT-6 reasoning model",
    body: "The AI finds exact resume quotes and rates the depth of that evidence. Fixed rules calculate the score. Text is processed through the configured AI gateway; do not upload information you are not authorised to share.",
  },
  {
    icon: BadgeCheck,
    fear: "“Is this a subscription trap?”",
    title: "Zero-trap payment",
    body: `First check and edits are free. ₹${LAUNCH_INR} unlocks 30 days of fresh checks and downloads. No auto-renewal, clear limits and clear refunds.`,
  },
];

export function TrustPillars() {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-10">
      <div className="relative overflow-hidden rounded-3xl border-2 border-primary/40 bg-gradient-to-br from-primary/10 via-card to-success/10 p-6 shadow-glow md:p-10">
        <div className="flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 font-mono text-xs uppercase tracking-widest text-primary-foreground">
            <ShieldCheck className="h-4 w-4" />
            Why trust us
          </span>
        </div>
        <h2 className="mt-4 text-center text-3xl md:text-4xl">
          Your work, your words, your money: <span className="text-gradient">protected.</span>
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-muted-foreground">
          Five promises we build into every scan, so you never have to wonder what happens to your
          resume.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {PILLARS.map((p) => (
            <div
              key={p.title}
              className="rounded-xl border bg-card p-5 shadow-sheet transition hover:-translate-y-0.5 hover:border-primary/50"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                <p.icon className="h-5 w-5 text-primary" />
              </span>
              <p className="mt-3 text-xs italic text-muted-foreground">{p.fear}</p>
              <h3 className="mt-1 text-base font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{p.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 border-t">
      <div className="grid w-full gap-6 px-4 py-10 sm:px-6 lg:px-10 text-sm text-muted-foreground sm:grid-cols-[2fr_1fr]">
        <div>
          <Logo tagline={null} />
          <p className="mt-1 text-xs font-medium text-primary">An initiative by Design shots</p>
          <p className="mt-2">The ATS check built only for Product & UX designers. By Design Shots.</p>
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="font-medium text-foreground">Trust</p>
          <Link className="flex min-h-10 items-center" to="/privacy">Privacy policy</Link>
          <Link className="flex min-h-10 items-center" to="/terms">Terms of service</Link>
          <Link className="flex min-h-10 items-center" to="/refund">Refund policy</Link>
          <a className="flex min-h-10 items-center underline" href="mailto:design.shots.conference@gmail.com">
            Contact support
          </a>
        </div>
      </div>
      <p className="pb-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Design Shots. Payments secured by Razorpay.
      </p>
    </footer>
  );
}

export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <article className="mx-auto max-w-2xl py-8 [&_h2]:mt-8 [&_h2]:text-lg [&_h2]:font-semibold [&_li]:mt-1 [&_p]:mt-3 [&_p]:text-muted-foreground [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:text-muted-foreground">
      <h1 className="text-3xl">{title}</h1>
      <p className="text-xs">Last updated {updated}</p>
      {children}
    </article>
  );
}
