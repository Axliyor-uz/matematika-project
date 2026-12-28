/** Checking the answers of the SAT words. Pure functions. */
import { answersFor, label, type SatEntry } from "./words";

const APOSTROPHES = /[\u2018\u2019\u201B\u02BB\u02BC\u0060\u00B4\u2032\uFF07]/g;
const HYPHENS = /[-\u2010\u2011\u2012\u2013\u2014/]+/;

/** The part of a word that is compared: capital letters and punctuation never count, apostrophes do. */
const normalize = (word: string) =>
  word
    .replace(APOSTROPHES, "'") // before normalize(), which would break up "´"
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}']/gu, "")
    .replace(/^'+|'+$/g, "");

/** The words of a text as one string. "well-behaved" is two words, or one when hyphens are not split. */
const compared = (text: string, splitHyphens: boolean) =>
  text
    .split(/\s+/)
    .flatMap((word) => (splitHyphens ? word.split(HYPHENS) : [word]))
    .map(normalize)
    .filter(Boolean)
    .join(" ");

/** Spelling counts. "well-behaved" may be typed as "well behaved" or as "wellbehaved". */
function matches(typed: string, answers: readonly string[]): boolean {
  const given = compared(typed, true);
  return given !== "" && answers.some((answer) => given === compared(answer, true) || given === compared(answer, false));
}

/** "Capitalize (on)" is right as "capitalize" and as "capitalize on". */
export function isRightWord(typed: string, entry: Pick<SatEntry, "word">): boolean {
  return matches(typed, answersFor(entry.word));
}

/** In the gap only the form of the sentence is right: “substantiated”, not “substantiate”. */
export function isRightForm(typed: string, entry: Pick<SatEntry, "form">): boolean {
  return matches(typed, [entry.form]);
}

/** Where the form is in the example, as [start, end]. A whole word is better than a part of one. */
export function findForm(example: string, form: string): [start: number, end: number] | null {
  const straight = (text: string) => text.replace(/[\u2018\u2019\u02BC]/g, "'");
  const wanted = straight(form.trim()).replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&");
  const text = straight(example);
  const inWord = (char: string | undefined) => /[\p{L}\p{N}]/u.test(char ?? "");
  const found = [...text.matchAll(new RegExp(wanted, "giu"))].map(
    ({ index, 0: match }): [number, number] => [index, index + match.length],
  );
  return found.find(([start, end]) => !inWord(text[start - 1]) && !inWord(text[end])) ?? found[0] ?? null;
}

/** The example around its word: before it, the word as written, and after it. null when the form is not there. */
export function gapOf(entry: Pick<SatEntry, "example" | "form">): { before: string; form: string; after: string } | null {
  const place = findForm(entry.example, entry.form);
  if (!place) return null;
  const [start, end] = place;
  return { before: entry.example.slice(0, start), form: entry.example.slice(start, end), after: entry.example.slice(end) };
}

/** What the learner has to type, for the hint, the answer and the voice. The longest form comes first. */
export function typedAnswer(entry: Pick<SatEntry, "word">): string {
  return [...answersFor(entry.word)].sort((a, b) => b.length - a.length)[0];
}

/** The first hint shows half of the letters, the second one the whole word. Very short words are shown at once. */
export function hintText(word: string, level: 1 | 2): string {
  const letters = [...word];
  if (level === 2 || letters.length <= 2) return word;
  const shown = Math.ceil(letters.length / 2);
  return letters.slice(0, shown).join("") + "·".repeat(letters.length - shown);
}

/** The number of letters that must change to turn one text into the other. */
export function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = row[j];
      row[j] = Math.min(above + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return row[b.length];
}

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
const withoutDot = (text: string) => text.replace(/[.\s]+$/, "");

export interface Mistake {
  /** What the learner typed. null: a word was chosen, or the answer was shown. */
  typed: string | null;
  /** The wrong word that was chosen from the options. */
  chosen?: { word: string; meaning: string };
  /** The learner used a hint or showed the answer. */
  helped?: boolean;
}

/** What to say after a mistake. The page puts it into the learner's language. */
export type Reason =
  | { kind: "means"; word: string; meaning: string }
  | { kind: "form"; form: string }
  | { kind: "spelling"; typed: string }
  | { kind: "hinted" }
  | { kind: "tip"; tip: string };

/** One line after a mistake: why the answer is right, or how to remember it. */
export function reasonFor(
  entry: Pick<SatEntry, "word" | "form"> & { tip: string },
  kind: "choose" | "type" | "gap",
  mistake: Mistake,
): Reason {
  if (mistake.chosen) {
    return { kind: "means", word: mistake.chosen.word, meaning: lowerFirst(withoutDot(mistake.chosen.meaning)) };
  }
  const typed = mistake.typed?.trim() ?? "";
  if (typed !== "" && !mistake.helped) {
    // The word is right, but the sentence needs another form of it.
    if (kind === "gap" && isRightWord(typed, entry)) return { kind: "form", form: entry.form };
    const wanted = (kind === "gap" ? entry.form : label(entry.word)).toLowerCase();
    if (editDistance(typed.toLowerCase(), wanted) <= Math.max(1, Math.floor(wanted.length / 4))) return { kind: "spelling", typed };
  }
  return { kind: "tip", tip: entry.tip };
}
