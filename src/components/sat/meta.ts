import type { Locale } from "@/i18n/config";
import type { SatDifficulty, SatDomain, SatTest } from "@/content/sat/types";

/** Colour of each domain, the same everywhere: chips, bars and dots. */
export const domainTone: Record<SatDomain, { dot: string; soft: string; bar: string }> = {
  algebra: { dot: "bg-brand", soft: "bg-brand-soft text-brand-ink", bar: "bg-brand" },
  advanced: { dot: "bg-art-sky", soft: "bg-art-sky-soft text-uni-ink", bar: "bg-art-sky" },
  data: { dot: "bg-art-sun", soft: "bg-art-sun-soft text-gold-ink", bar: "bg-art-sun" },
  geometry: { dot: "bg-art-coral", soft: "bg-art-coral-soft text-warm-ink", bar: "bg-art-coral" },
};

/** College Board's own names, used inside the test and its report, which are in English. */
export const domainName: Record<SatDomain, string> = {
  algebra: "Algebra",
  advanced: "Advanced Math",
  data: "Problem-Solving and Data Analysis",
  geometry: "Geometry and Trigonometry",
};

export const difficultyName: Record<SatDifficulty, string> = { easy: "Easy", medium: "Medium", hard: "Hard" };

/** Filled pips for difficulty: one, two or three of three. */
export const difficultyLevel: Record<SatDifficulty, number> = { easy: 1, medium: 2, hard: 3 };

export const testTitle = (test: SatTest, locale: Locale) =>
  typeof test.title === "string" ? test.title : test.title[locale];
