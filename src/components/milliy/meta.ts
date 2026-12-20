import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import type { MilliySection } from "@/content/milliy/types";

export type MilliyLabels = Dictionary["teacher"]["milliy"];
/** Every language's labels: the section switches language without a reload. */
export type AllLabels = Record<Locale, MilliyLabels>;

export const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));

/**
 * At most one decimal, with the local separator: 61,4 (uz, ru) or 61.4 (en).
 * Not Intl: browsers without Uzbek locale data print "1.3" where the server
 * prints "1,3", which breaks hydration.
 */
export const num = (n: number, lang: Locale) => {
  const s = String(Math.round(n * 10) / 10);
  return lang === "en" ? s : s.replace(".", ",");
};

/*
 * Section colours, validated as a categorical set (dataviz validator, light and
 * dark surfaces, all checks pass): sky · coral · violet. Text never takes these
 * colours; they sit on marks next to a printed name.
 */
export const sectionTone: Record<MilliySection, string> = {
  "Y-1": "var(--color-mod-sky)",
  "Y-2": "var(--color-mod-coral)",
  O: "var(--color-mod-violet)",
};

/** The section's own accent: teal, as on the teacher dashboard card. */
export const TONE = "var(--color-mod-teal)";

export const LETTERS = ["A", "B", "C", "D", "E", "F"] as const;

export const clock = (s: number) => {
  const v = Math.max(0, Math.ceil(s));
  const h = Math.floor(v / 3600);
  const m = Math.floor((v % 3600) / 60);
  const sec = String(v % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};

/** "20.12.2026 · 15:47": numeric, so it reads the same in every language and browser. */
export const stamp = (ms: number) => {
  const d = new Date(ms);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${two(d.getDate())}.${two(d.getMonth() + 1)}.${d.getFullYear()} · ${two(d.getHours())}:${two(d.getMinutes())}`;
};
