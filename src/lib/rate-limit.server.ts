import { createHash } from "node:crypto";
import { getRequestIP } from "@tanstack/react-start/server";

/** Free checks stay free but are capped per visitor per day so the AI can't be called without limit. */
export const FREE_SCANS_PER_DAY = 20;

export async function checkFreeScanLimit() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const ip = getRequestIP({ xForwardedFor: true }) ?? "unknown";
  const visitor = createHash("sha256").update(`ft-free:${ip}`).digest("hex").slice(0, 32);
  const since = new Date(Date.now() - 864e5).toISOString();
  const { count, error } = await supabaseAdmin
    .from("free_scan_log")
    .select("id", { count: "exact", head: true })
    .eq("visitor", visitor)
    .gte("created_at", since);
  if (!error && (count ?? 0) >= FREE_SCANS_PER_DAY)
    throw new Error("You've reached today's limit of free checks. Please try again tomorrow.");
  await supabaseAdmin.from("free_scan_log").insert({ visitor });
}
