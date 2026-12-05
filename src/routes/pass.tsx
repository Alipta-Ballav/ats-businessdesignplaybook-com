import { FeatureTable } from "@/components/pricing/FeatureTable";
import { PaymentPromise } from "@/components/trust/Trust";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { PaywallModal } from "@/components/PaywallModal";
import { supabase } from "@/integrations/supabase/client";
import { hasPaidAccess, passEndsAt, planTerms, LAUNCH_BANNER, LAUNCH_INR, PASS_DAYS, PASS_MATCHES, PASS_SCANS, POWER_INR, POWER_MATCHES, POWER_SCANS, POWER_VARIANTS } from "@/lib/plans";
import { passAllowance, PRO_EVENT, usePowerPass } from "@/lib/pro";

export const Route = createFileRoute("/pass")({
  head: () => ({
    meta: [
      { title: "Job Hunt Pass — buy or renew · FutureTalent AI" },
      {
        name: "description",
        content:
          `Buy or renew the ₹${LAUNCH_INR} ${PASS_DAYS}-day Job Hunt Pass: fresh resume checks after edits, job matching and Word/PDF downloads. No auto-renewal.`,
      },
      { property: "og:title", content: "Job Hunt Pass — buy or renew · FutureTalent AI" },
      {
        property: "og:description",
        content:
          `₹${LAUNCH_INR} for ${PASS_DAYS} days, ${PASS_SCANS} fresh checked scores and ${PASS_MATCHES} job matches. Pay by UPI or card. No auto-renewal.`,
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PassPage,
});

type Pay = { plan: string; amount: number; status: string; paid_at: string | null };

function PassPage() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [pays, setPays] = useState<Pay[]>([]);
  const [left, setLeft] = useState<number | null>(0);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const load = async () => {
      const { data: s } = await supabase.auth.getSession();
      const uid = s.session?.user.id;
      setSignedIn(!!uid);
      if (!uid) return;
      const { data } = await supabase
        .from("payments")
        .select("plan, amount, status, paid_at")
        .eq("user_id", uid)
        .eq("status", "completed")
        .order("paid_at", { ascending: false });
      setPays((data ?? []) as Pay[]);
      setLeft(await passAllowance());
    };
    void load();
    window.addEventListener(PRO_EVENT, load);
    window.addEventListener("focus", load);
    return () => {
      window.removeEventListener(PRO_EVENT, load);
      window.removeEventListener("focus", load);
    };
  }, []);
  const active = pays.filter((p) => hasPaidAccess(p));
  const expiry = active
    .map((p) => passEndsAt(p))
    .sort((a, b) => b - a)[0];
  const status = !signedIn
    ? null
    : left === null
      ? "No score limit on this account"
      : active.length
        ? `${left} of ${active.reduce((n, p) => n + planTerms(p.plan).scans, 0)} fresh score credits left · expires ${new Date(expiry!).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`
        : pays.length
          ? "Your pass has expired"
          : "You don't have a pass yet";
  const label = active.length
    ? "Renew or add a pass"
    : pays.length
      ? "Renew pass"
      : "Buy pass";
  return (
    <section className="w-full py-12 space-y-6" aria-labelledby="pass-title">
      <h1 id="pass-title" className="text-3xl font-semibold">Choose the pass for your next step</h1>
      <p className="max-w-3xl text-sm text-muted-foreground">
        A pass is for actions that re-read a resume or create a new file. Your first check,
        recommendations, manual edits and AI rewrites stay free.
      </p>
      <p className="rounded-md bg-primary/10 px-4 py-2 text-center text-sm font-semibold text-primary">
        {LAUNCH_BANNER}
      </p>
      <div className="rounded-lg border p-6 space-y-4">
        <p className="text-sm text-muted-foreground">
          <strong className="text-foreground">Why buy a pass?</strong> Use it to match a job post,
          calculate a fresh score after edits, or download the revised Word/PDF. Job Hunt lasts
          30 days with {PASS_SCANS} fresh checked scores and {PASS_MATCHES} job matches. Power Searcher lasts 60 days with{" "}
          {POWER_SCANS} fresh checked scores, {POWER_MATCHES} job matches, and up to {POWER_VARIANTS} role variants.
        </p>
        {status && <p className="font-medium">{status}</p>}
        {signedIn === null ? (
          <p role="status" className="min-h-10 rounded-md border bg-muted/40 px-4 py-3 text-center text-sm text-muted-foreground">
            Checking your account and pass status…
          </p>
        ) : signedIn === false ? (
          <Button asChild className="w-full">
            <Link to="/auth" search={{ mode: "signin", redirect: "/pass" }}>
              Sign in to buy or renew
            </Link>
          </Button>
        ) : (
          <Button
            className="w-full"
            size="lg"
            onClick={() => setOpen(true)}
          >
            {label}
          </Button>
        )}
        {signedIn && <WorkspaceLink />}
        <div className="mt-6"><FeatureTable jobHuntInr={LAUNCH_INR} /></div>
        <PaymentPromise />
      </div>
      {pays.length > 0 && (
        <div className="space-y-2">
          <h2 className="font-medium">Past payments</h2>
          <ul className="text-sm text-muted-foreground space-y-1">
            {pays.map((p, i) => (
              <li key={i}>
                ₹{p.amount / 100} ·{" "}
                {p.paid_at ? new Date(p.paid_at).toLocaleDateString("en-IN") : ""} ·{" "}
                {hasPaidAccess(p) ? "active" : "expired"}
              </li>
            ))}
          </ul>
        </div>
      )}
      <PaywallModal
        open={open}
        onOpenChange={setOpen}
        reason={`Job Hunt: ${PASS_SCANS} fresh checked scores and ${PASS_MATCHES} job matches for 30 days. Power Searcher: ${POWER_SCANS} scores, ${POWER_MATCHES} job matches and ${POWER_VARIANTS} role variants for 60 days.`}
      />
    </section>
  );
}

function WorkspaceLink() {
  const power = usePowerPass();
  if (power === null) return null;
  return power ? (
    <Button asChild variant="outline" className="w-full">
      <Link to="/my-resumes">Open Multi-Resume Workspace</Link>
    </Button>
  ) : (
    <p className="text-center text-xs text-muted-foreground">
      The Multi-Resume Workspace (role variants) comes with the ₹{POWER_INR} Power Searcher Pass.
    </p>
  );
}
