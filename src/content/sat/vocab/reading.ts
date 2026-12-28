/**
 * The passage and the quiz of a set, ready for the page: every marked word and every option knows its meaning.
 * Pure functions. They run on the server, so the browser gets only the finished text.
 */
import { label, wordKey, type SatEntry, type SatListWord, type SatSetFile } from "./words";

/** What a word means, as short as possible. */
export interface Gloss {
  key: string;
  word: string;
  meaning: string;
  uzbek?: string;
}

/** Plain text, or a marked word of the passage. */
export type Piece = string | { text: string; gloss: Gloss };

export interface Passage {
  title: string;
  subtitle: string | null;
  paragraphs: Piece[][];
}

export interface QuizOption {
  text: string;
  gloss: Gloss;
}

export interface QuizQuestion {
  /** The sentence before the gap and after it. */
  before: string;
  after: string;
  options: QuizOption[];
  /** The place of the right option, from 0. */
  answer: number;
}

/* ── From a word in a text to the word of the list ───────────────────────── */

const plain = (text: string) => text.replace(/[\u2018\u2019\u02BC]/g, "'").toLowerCase().trim();
const first = (text: string) => text.split(" ")[0];

/** Forms that do not begin like the word of the list. */
const IRREGULAR: Record<string, string> = { vexed: "vexing", viability: "viable", mistake: "mistook" };

/** The forms of a word, made by the rules of spelling. Only the first word of a phrase changes: "attests to". */
function forms(text: string): Set<string> {
  const word = first(text);
  const rest = text.slice(word.length);
  const made = [word, ...["s", "es", "ed", "d", "ing", "ly"].map((end) => word + end)];
  if (word.endsWith("e")) made.push(...["ing", "y"].map((end) => word.slice(0, -1) + end));
  if (word.endsWith("y")) made.push(...["ies", "ied", "ily"].map((end) => word.slice(0, -1) + end));
  if (/[bdglmnprt]$/.test(word)) made.push(...["ed", "ing"].map((end) => word + word.at(-1) + end));
  return new Set(made.map((form) => form + rest));
}

const sameWord = (a: string, b: string) => forms(a).has(b) || forms(b).has(a);

/** The number of letters at the start that two words of one family share: "permeation" and "permeate" share 7. */
function family(a: string, b: string): number {
  let shared = 0;
  while (shared < a.length && a[shared] === b[shared]) shared++;
  return shared >= 5 && shared >= Math.min(a.length, b.length) - 3 ? shared : 0;
}

/**
 * How well a word of the list fits a word of a text: 0 is "not at all". The text can have another form
 * ("nullified"), only a part of a phrase ("authenticated" for "authenticated by"), or a word of the same family.
 */
function fit(text: string, names: readonly string[]): number {
  if (names.includes(text)) return 100;
  if (names.some((name) => sameWord(text, name))) return 90;
  if (names.some((name) => (text.includes(" ") || name.includes(" ")) && sameWord(first(text), first(name)))) return 80;
  return Math.max(...names.map((name) => family(first(text), first(name))));
}

function bestFit<T>(text: string, words: readonly T[], namesOf: (word: T) => string[], least = 1): T | null {
  let best: T | null = null;
  let points = least - 1;
  for (const word of words) {
    const now = fit(text, namesOf(word));
    if (now > points) [best, points] = [word, now];
  }
  return best;
}

/**
 * The word of the list behind a word of a passage or a quiz. The words of the set come first. The book also uses
 * some words of other sets, and there only a clear match counts. null when there is none.
 */
export function glossOf(text: string, own: readonly SatEntry[], all: readonly SatListWord[]): Gloss | null {
  const wanted = IRREGULAR[plain(text)] ?? plain(text);
  const entry = bestFit(wanted, own, (word) => [wordKey(word.word), plain(word.form)]);
  if (entry) return { key: wordKey(entry.word), word: label(entry.word), meaning: entry.meaning, uzbek: entry.uzbek };
  const other = bestFit(wanted, all, (word) => [word.key], 80);
  return other && { key: other.key, word: other.word, meaning: other.meaning, uzbek: other.uzbek };
}

function mustGloss(text: string, file: SatSetFile, all: readonly SatListWord[]): Gloss {
  const gloss = glossOf(text, file.words, all);
  if (!gloss) throw new Error(`"${text}" in the set ${file.id} is not in the list of words.`);
  return gloss;
}

/* ── Passage and quiz ────────────────────────────────────────────────────── */

/** The passage as pieces. In the data *word* marks a word of the list. */
export function buildPassage(file: SatSetFile, all: readonly SatListWord[]): Passage {
  const { title, subtitle, paragraphs } = file.passage;
  return {
    title,
    subtitle,
    paragraphs: paragraphs.map((text) =>
      text
        .split(/\*([^*]+)\*/)
        // Every second part was between two stars.
        .map((part, i): Piece => (i % 2 === 1 ? { text: part, gloss: mustGloss(part, file, all) } : part))
        .filter((piece) => piece !== ""),
    ),
  };
}

export function buildQuiz(file: SatSetFile, all: readonly SatListWord[]): QuizQuestion[] {
  return file.quiz.map(({ question, options, answer }) => {
    const [before, after] = question.split("___");
    return { before, after, answer, options: options.map((text) => ({ text, gloss: mustGloss(text, file, all) })) };
  });
}

/** The text of a paragraph without marks, for the voice. */
export const paragraphText = (pieces: readonly Piece[]) => pieces.map((piece) => (typeof piece === "string" ? piece : piece.text)).join("");

/** A learner reads about 140 words of a new English text in a minute. */
const WORDS_A_MINUTE = 140;

/** How many minutes the passage takes. */
export function readingTime(file: Pick<SatSetFile, "passage">): number {
  const words = file.passage.paragraphs.join(" ").split(/\s+/).length;
  return Math.max(1, Math.round(words / WORDS_A_MINUTE));
}
