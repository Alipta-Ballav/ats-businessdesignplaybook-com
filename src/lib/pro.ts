import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { hasPaidAccess, hasPowerAccess, passMatchesLeft, passScansLeft, passSummary } from "@/lib/plans";

/** A paid scan unlocks every Pro feature for the report it produced (this browser tab). */
const UNLOCK_KEY = "ft-report-unlocked";
export const PRO_EVENT = "ft-pro-changed";
export const setReportUnlocked = (on: boolean) => {
  if (on) sessionStorage.setItem(UNLOCK_KEY, "1");
  else sessionStorage.removeItem(UNLOCK_KEY);
  window.dispatchEvent(new Event(PRO_EVENT));
};
export const notifyProChanged = () => window.dispatchEvent(new Event(PRO_EVENT));

/** Paid scan credits left for the signed-in user (read under RLS). */
export async function creditsLeft(): Promise<number> {
  const { data: s } = await supabase.auth.getSession();
  const uid = s.session?.user.id;
  if (!uid) return 0;
  const { data } = await supabase
    .from("scan_credits")
    .select("credits")
    .eq("user_id", uid)
    .maybeSingle();
  return data?.credits ?? 0;
}

/** Pro entitlement: admin role, active 30-day pass, or a preserved earlier lifetime purchase. */
export function usePro(): boolean {
  const [pro, setPro] = useState(false);
  useEffect(() => {
    let live = true;
    const check = async () => {
      const { data: s } = await supabase.auth.getSession();
      const uid = s.session?.user.id;
      if (!uid) {
        if (live) setPro(false);
        return;
      }
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", uid)
        .eq("role", "admin")
        .maybeSingle();
      if (data) {
        if (live) setPro(true);
        return;
      }
      const { data: paid } = await supabase
        .from("payments")
        .select("plan, amount, status, paid_at")
        .eq("user_id", uid)
        .eq("status", "completed");
      if (live) setPro(paid?.some((payment) => hasPaidAccess(payment)) ?? false);
    };
    void check();
    const on = () => {
      void check();
    };
    window.addEventListener(PRO_EVENT, on);
    window.addEventListener("focus", on);
    const timer = window.setInterval(on, 30_000);
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      void check();
    });
    return () => {
      live = false;
      window.removeEventListener(PRO_EVENT, on);
      window.removeEventListener("focus", on);
      window.clearInterval(timer);
      sub.subscription.unsubscribe();
    };
  }, []);
  return pro;
}

export async function isAdmin(): Promise<boolean> {
  const { data: s } = await supabase.auth.getSession();
  const uid = s.session?.user.id;
  if (!uid) return false;
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", uid)
    .eq("role", "admin")
    .maybeSingle();
  return !!data;
}

/** Pass scan allowance: null = no cap (admin or lifetime), else scans left in the active pass. */
export async function passAllowance(kind: "rescore" | "job_match" = "rescore"): Promise<number | null> {
  const { data: s } = await supabase.auth.getSession();
  const uid = s.session?.user.id;
  if (!uid) return 0;
  if (await isAdmin()) return null;
  const { data: paid } = await supabase
    .from("payments")
    .select("plan, amount, status, paid_at")
    .eq("user_id", uid)
    .eq("status", "completed");
  const active = (paid ?? []).filter((p) => hasPaidAccess(p));
  if (active.some((p) => p.plan === "single")) return null;
  if (!active.length) return 0;
  const since = active.map((p) => p.paid_at!).sort()[0]!;
  const { count } = await supabase
    .from("pass_scans")
    .select("id", { count: "exact", head: true })
    .eq("user_id", uid)
    .eq("kind", kind)
    .gte("created_at", since);
  const plans = active.map((p) => p.plan);
  return kind === "job_match" ? passMatchesLeft(count ?? 0, plans) : passScansLeft(count ?? 0, plans);
}
/**
 * Live pass allowance shared by every screen: undefined while loading, null = uncapped, else uses left.
 * Reloads on PRO_EVENT (payment, rescore, job match), sign-in changes and window focus so all counts agree.
 */
export function usePassAllowance(kind: "rescore" | "job_match" = "rescore"): number | null | undefined {
  const [left, setLeft] = useState<number | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    const load = () => {
      void passAllowance(kind).then((n) => live && setLeft(n)).catch(() => undefined);
    };
    load();
    window.addEventListener(PRO_EVENT, load);
    window.addEventListener("focus", load);
    const { data: sub } = supabase.auth.onAuthStateChange(() => load());
    return () => {
      live = false;
      window.removeEventListener(PRO_EVENT, load);
      window.removeEventListener("focus", load);
      sub.subscription.unsubscribe();
    };
  }, [kind]);
  return left;
}

/** Power Searcher entitlement (admins included) for the Multi-Resume Workspace. */
export function usePowerPass(): boolean | null {
  const [power, setPower] = useState<boolean | null>(null);
  useEffect(() => {
    let live = true;
    const load = async () => {
      const { data: s } = await supabase.auth.getSession();
      const uid = s.session?.user.id;
      if (!uid) return live && setPower(false);
      if (await isAdmin()) return live && setPower(true);
      const { data } = await supabase
        .from("payments")
        .select("plan, amount, status, paid_at")
        .eq("user_id", uid)
        .eq("status", "completed");
      if (live) setPower(hasPowerAccess(data ?? []));
    };
    void load();
    const on = () => void load();
    window.addEventListener(PRO_EVENT, on);
    return () => {
      live = false;
      window.removeEventListener(PRO_EVENT, on);
    };
  }, []);
  return power;
}

export type PassStatus = { tier: import("@/lib/plans").PassTier | "admin"; left: number | null; endsAt: number | null; daysLeft: number | null };
/** Signed-in user's current pass, scans left and expiry; null while loading or signed out. */
export function usePassStatus(): PassStatus | null {
  const [status, setStatus] = useState<PassStatus | null>(null);
  useEffect(() => {
    let live = true;
    const load = async () => {
      const { data: s } = await supabase.auth.getSession();
      const uid = s.session?.user.id;
      if (!uid) return live && setStatus(null);
      if (await isAdmin()) return live && setStatus({ tier: "admin", left: null, endsAt: null, daysLeft: null });
      const { data } = await supabase.from("payments").select("plan, amount, status, paid_at").eq("user_id", uid).eq("status", "completed");
      const summary = passSummary(data ?? []);
      const left = summary.tier === "power" || summary.tier === "job_hunt" ? await passAllowance() : null;
      if (live) setStatus({ ...summary, left });
    };
    void load();
    window.addEventListener(PRO_EVENT, load);
    window.addEventListener("focus", load);
    const { data: sub } = supabase.auth.onAuthStateChange(() => void load());
    return () => { live = false; window.removeEventListener(PRO_EVENT, load); window.removeEventListener("focus", load); sub.subscription.unsubscribe(); };
  }, []);
  return status;
}
