import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";

/** Visitor country from the edge header; null when unknown (e.g. local dev). */
export const getVisitorCountry = createServerFn({ method: "GET" }).handler(async () => {
  const c = getRequestHeader("cf-ipcountry")?.trim().toUpperCase();
  return { country: c && /^[A-Z]{2}$/.test(c) && c !== "XX" && c !== "T1" ? c : null };
});
