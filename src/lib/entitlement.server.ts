import type { SupabaseClient } from "@supabase/supabase-js";
import { hasPaidAccess, passMatchesLeft, passScansLeft } from "@/lib/plans";

export type UsageKind = "rescore" | "job_match";

/** Server-side verified-scan allowance: null = uncapped (admin or lifetime), else scans left. Mirrors passAllowance in pro.ts. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function serverAllowance(supabase: SupabaseClient<any>, uid: string, kind: UsageKind = "rescore"): Promise<number | null> {
  const { data: admin } = await supabase.rpc("has_role", { _user_id: uid, _role: "admin" });
  if (admin) return null;
  const { data: paid, error } = await supabase
    .from("payments")
    .select("plan, amount, status, paid_at")
    .eq("user_id", uid)
    .eq("status", "completed");
  if (error) throw new Error("Couldn't check your pass. Please try again.");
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

/** Paid downloads (Word / PDF): admin or any active verified pass — same rule as the browser's usePro. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function hasExportAccess(supabase: SupabaseClient<any>, uid: string): Promise<boolean> {
  const { data: admin } = await supabase.rpc("has_role", { _user_id: uid, _role: "admin" });
  if (admin) return true;
  const { data: paid, error } = await supabase
    .from("payments")
    .select("plan, amount, status, paid_at")
    .eq("user_id", uid)
    .eq("status", "completed");
  if (error) throw new Error("Couldn't check your pass. Please try again.");
  return (paid ?? []).some((p) => hasPaidAccess(p));
}
