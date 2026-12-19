import type { Localized } from "@/i18n/config";

/** The four content domains of the digital SAT Math section. */
export type SatDomain = "algebra" | "advanced" | "data" | "geometry";

export type SatDifficulty = "easy" | "medium" | "hard";

/** A drawing shown next to a question (see components/sat/figures.tsx). */
export type SatFigure = "line" | "parabola" | "bars" | "triangle";

/**
 * One question. Text is English, like the real test; math goes between `$…$`
 * (KaTeX) and a literal dollar sign is written `\$`.
 * With `choices` it is multiple choice and `answer` is "A"–"D";
 * without them the student types the answer and `answer` is a number or fraction.
 */
export type SatQuestion = {
  id: string;
  domain: SatDomain;
  skill: string;
  difficulty: SatDifficulty;
  prompt: string;
  figure?: SatFigure;
  choices?: readonly [string, string, string, string];
  answer: string;
  /** Other forms that also count as correct for a typed answer (e.g. "16.8" for "84/5"). */
  accepted?: readonly string[];
  explanation: string;
};

export type SatRoute = "easier" | "harder";

/** An adaptive test: one fixed first module and two second modules to route between. */
export type SatTest = {
  id: string;
  title: string | Localized;
  /** Built into the app, or made by the teacher and kept in this browser. */
  kind: "sample" | "custom";
  domains: SatDomain[];
  module1: string[];
  easier: string[];
  harder: string[];
  minutes: number;
  /** Correct answers in module 1 needed for the harder module 2. */
  threshold: number;
  createdAt?: number;
};

/** A finished sitting, kept so the teacher can open the report again. */
export type SatAttempt = {
  id: string;
  testId: string;
  testTitle: string;
  startedAt: number;
  finishedAt: number;
  route: SatRoute;
  module1: string[];
  module2: string[];
  answers: Record<string, string>;
  flagged: string[];
  /** Seconds spent on each question. */
  seconds: Record<string, number>;
  correct: number;
  total: number;
  band: { lower: number; upper: number };
};
