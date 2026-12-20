import type { Localized } from "@/i18n/config";

/*
 * The Milliy sertifikat (national certificate) maths paper, DTM format:
 *
 *   Y-1  #1–32   closed, one of four choices (A–D)
 *   Y-2  #33–35  closed block: three questions share one list of choices (A–F)
 *   O    #36–45  open: the student types a number
 *
 * Every question carries its printed ball (1.3 / 2.2 / 3.2); a full paper adds
 * up to exactly 100. All content lives in milliy-math.json, in three languages.
 * Math goes between `$…$` (KaTeX).
 */

export type MilliySection = "Y-1" | "Y-2" | "O";

/** The seven parts of the syllabus the paper is drawn from. */
export type MilliyTopic =
  | "numbers"
  | "algebraic"
  | "equations"
  | "functions"
  | "geometry"
  | "analysis"
  | "probability";

/** A drawing shown next to a question (components/milliy/figures.tsx). */
export type MilliyFigure = "right-triangle" | "altitude" | "circle-chord" | "inscribed-angle" | "cylinder" | "cone" | "trapezoid";

type Base = {
  id: string;
  section: MilliySection;
  topic: MilliyTopic;
  /** A short name of the skill, shown in the bank and the report. */
  skill: Localized;
  prompt: Localized;
  explanation: Localized;
  figure?: MilliyFigure;
};

/** Y-1: four choices, `answer` is "A"–"D". Choices are math, the same in every language. */
export type ChoiceQuestion = Base & {
  type: "choice";
  ball: number;
  choices: [string, string, string, string];
  answer: string;
};

/** Y-2: one stem, several questions, one shared list of choices (A–F). Each item is one numbered slot. */
export type MatchQuestion = Base & {
  type: "match";
  options: string[];
  items: { prompt: Localized; answer: string; ball: number }[];
};

/** O: a typed number. `answer` may be a fraction ("2/15"); `accepted` lists other forms. */
export type OpenQuestion = Base & {
  type: "open";
  ball: number;
  answer: string;
  accepted?: string[];
};

export type MilliyQuestion = ChoiceQuestion | MatchQuestion | OpenQuestion;

export type MilliyPaper = {
  id: string;
  /** A full 45-slot paper gets a certificate grade; a mini paper gets a score only. */
  kind: "full" | "mini";
  title: Localized;
  minutes: number;
  questions: string[];
};

export type MilliyGrade = { grade: string; min: number };

export type MilliyBank = {
  /** Highest first. Below the last `min` there is no certificate. */
  grades: MilliyGrade[];
  topics: { key: MilliyTopic; name: Localized }[];
  sections: { key: MilliySection; name: Localized }[];
  questions: MilliyQuestion[];
  papers: MilliyPaper[];
};

/** One numbered answer on a paper. A Y-2 block has one slot per item. */
export type MilliySlot = {
  /** `q12`, or `q33.0` for the first item of a block: the key answers are stored under. */
  key: string;
  /** Position on the paper, 1-based. */
  number: number;
  question: MilliyQuestion;
  /** The item of a block, else -1. */
  item: number;
  section: MilliySection;
  topic: MilliyTopic;
  ball: number;
};

/** A finished sitting, kept in this browser so the report can be opened again. */
export type MilliyAttempt = {
  id: string;
  paperId: string;
  paperTitle: Localized;
  full: boolean;
  /** The language the paper was sat in. */
  lang: keyof Localized;
  startedAt: number;
  finishedAt: number;
  answers: Record<string, string>;
  flagged: string[];
  /** Earned balls, scaled so the paper is out of 100. */
  score: number;
  correct: number;
  total: number;
};
