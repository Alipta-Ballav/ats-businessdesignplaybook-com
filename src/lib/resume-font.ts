import { useSyncExternalStore } from "react";
import { getResumeStyle } from "./resume-style";

/** Presentation-only font choice for the Edited text preview and the rebuilt Word layout. Never affects scoring. */
export const RESUME_FONTS = [
  { name: "Calibri", css: "Calibri, Carlito, 'Segoe UI', Arial, sans-serif" },
  { name: "Arial", css: "Arial, Helvetica, sans-serif" },
  { name: "Inter", css: "Inter, 'Segoe UI', Arial, sans-serif" },
  { name: "Roboto", css: "Roboto, 'Segoe UI', Arial, sans-serif" },
  { name: "Helvetica", css: "Helvetica, Arial, sans-serif" },
  { name: "Georgia", css: "Georgia, 'Times New Roman', serif" },
  { name: "Garamond", css: "Garamond, 'EB Garamond', Georgia, serif" },
  { name: "Times New Roman", css: "'Times New Roman', Times, serif" },
] as const;

let chosen: string | null = null;
const subs = new Set<() => void>();
/** The user's pick, else the uploaded Word file's font, else Calibri. */
export const getResumeFont = () => chosen ?? getResumeStyle()?.font ?? "Calibri";
export function setResumeFont(name: string | null) {
  chosen = name;
  subs.forEach((f) => f());
}
export const useResumeFont = () =>
  useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), getResumeFont, () => "Calibri");
export const fontCss = (name: string) =>
  RESUME_FONTS.find((f) => f.name.toLowerCase() === name.toLowerCase())?.css ?? `'${name}', Arial, sans-serif`;
