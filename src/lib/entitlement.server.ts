import type { SupabaseClient } from "@supabase/supabase-js";
import { hasPaidAccess, passScansLeft } from "@/lib/plans";

/** Server-side verified-scan allowance: null = uncapped (admin or lifetime), else scans left. Mirrors passAllowance in pro.ts. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function serverAllowance(supabase: SupabaseClient<any>, uid: string): Promise<number | null> {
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
    .gte("created_at", since);
  return passScansLeft(count ?? 0, active.map((p) => p.plan));
}
