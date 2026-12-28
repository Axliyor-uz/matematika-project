/**
 * The SAT words: the shape of the data, the key of a word, and the index of all sets.
 * Pure functions. The data was prepared in another project; `buildIndex` and `buildWordList` say how
 * data/index.json and data/words.json are made from data/sets, and the tests hold them to it.
 */

export const SAT_SOURCE = "Vocabook 4.0 by @satashkent";

/** How much there is to learn, for pages that do not load the index. A test holds it to the data. */
export const VOCAB_TOTAL = { words: 1305, sets: 56 } as const;

/** One word of a set, as it is in a file of data/sets. The last four fields are added set by set. */
export interface SatEntry {
  id: string;
  word: string;
  meaning: string;
  example: string;
  /** The exact text of the word inside the example. */
  form: string;
  synonyms: string[];
  antonyms: string[];
  top300: boolean;
  uzbek?: string;
  partOfSpeech?: string;
  /** British pronunciation, between slashes. */
  ipa?: string;
  /** One short help to remember the word. */
  tip?: string;
}

/** A word with everything that the learning steps need. */
export type ReadyEntry = SatEntry & Required<Pick<SatEntry, "uzbek" | "partOfSpeech" | "ipa" | "tip">>;

export interface SatPassage {
  title: string;
  subtitle: string | null;
  /** *word* marks a word of the set. */
  paragraphs: string[];
}

export interface SatQuestion {
  /** The gap is ___. */
  question: string;
  options: string[];
  /** The place of the right option, from 0. */
  answer: number;
}

export interface SatSetFile {
  id: string;
  part: "college-panda" | "sat-words";
  set: number;
  title: string;
  words: SatEntry[];
  passage: SatPassage;
  quiz: SatQuestion[];
}

export function isReady(entry: SatEntry): entry is ReadyEntry {
  return [entry.uzbek, entry.partOfSpeech, entry.ipa, entry.tip].every((text) => typeof text === "string" && text !== "");
}

/**
 * The same word in two sets has one key, so it has one progress.
 * "Delegate (verb)" and "Delegate" are the same word, and so are "To Stress" and "stress".
 * "Appeal to" is another word than "Appeal (to)", because it has another meaning.
 */
export function wordKey(word: string): string {
  return word
    .replace(/\([^)]*\)/g, " ")
    .replace(/[\u2018\u2019\u02BC]/g, "'")
    .toLowerCase()
    .trim()
    .replace(/^to\s+/, "")
    .replace(/\s+/g, " ");
}

/** "(verb)" and "(adj.)" only say what kind of word it is. "(on)" is a part of the word. */
const KIND_LABEL = /^(verb|adj\.?|adjective|noun|adv\.?|adverb)$/i;

/** The word as the learner sees it: "Capitalize (on)" gives "capitalize (on)", "Delegate (verb)" gives "delegate". */
export function label(word: string): string {
  return word
    .replace(/\(([^)]*)\)/g, (all, inside: string) => (KIND_LABEL.test(inside.trim()) ? "" : `(${inside.trim()})`))
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** What the learner may type for a word. "Capitalize (on)" is right as "capitalize" and as "capitalize on". */
export function answersFor(word: string): string[] {
  const shown = label(word);
  const bare = shown.replace(/\s*\([^)]*\)/g, "").trim();
  const withPart = shown.replace(/\(([^)]*)\)/g, "$1").replace(/\s+/g, " ").trim();
  const forms = [bare, withPart];
  // "To Stress" is a word that is often written without "to".
  if (/^to\s/i.test(word.trim())) forms.push(bare.replace(/^to\s+/, ""));
  return [...new Set(forms)];
}

export type PosClass = "noun" | "verb" | "adjective" | "adverb" | "other";

/** The kind of word, also for "phrasal verb" and "adjective phrase". The wrong options have the same one. */
export function posClass(partOfSpeech: string): PosClass {
  const text = partOfSpeech.toLowerCase();
  if (text.includes("adjective")) return "adjective";
  // Before "verb", because "adverb" has "verb" inside.
  if (text.includes("adverb")) return "adverb";
  if (text.includes("verb")) return "verb";
  if (text.includes("noun")) return "noun";
  return "other";
}

/** One set in the small index. */
export interface SatSetInfo {
  id: string;
  part: SatSetFile["part"];
  set: number;
  title: string;
  /** Every word of the set has Uzbek, part of speech, IPA and a tip. */
  ready: boolean;
  /** The keys of its words, in the order of the set. */
  keys: string[];
}

/** data/index.json: small, so the page of the SAT words can load it at once. */
export interface SatIndex {
  sets: SatSetInfo[];
  /** The set that teaches a word. A word in two sets is taught from the copy that is in the top 300. */
  home: Record<string, string>;
  /** The top 300, in the order in which they are taught. */
  top: string[];
  /** All other words, in the order of the sets. */
  rest: string[];
}

export function buildIndex(sets: readonly SatSetFile[]): SatIndex {
  const home: Record<string, string> = {};
  const isTop = new Set<string>();
  const order: string[] = [];
  for (const set of sets) {
    for (const entry of set.words) {
      const key = wordKey(entry.word);
      if (!(key in home)) {
        home[key] = set.id;
        order.push(key);
      }
      // The copy of a word that is in the top 300 teaches the word.
      if (entry.top300 && !isTop.has(key)) {
        isTop.add(key);
        home[key] = set.id;
      }
    }
  }
  return {
    sets: sets.map((set) => ({
      id: set.id,
      part: set.part,
      set: set.set,
      title: set.title,
      ready: set.words.every(isReady),
      keys: set.words.map((entry) => wordKey(entry.word)),
    })),
    home,
    // Sorted by the order in which the sets teach them.
    top: sortedBy(order, home, sets).filter((key) => isTop.has(key)),
    rest: sortedBy(order, home, sets).filter((key) => !isTop.has(key)),
  };
}

/** The order of the words: by the set that teaches them, and then by their place in it. */
function sortedBy(keys: readonly string[], home: Record<string, string>, sets: readonly SatSetFile[]): string[] {
  const place = new Map<string, number>();
  let number = 0;
  for (const set of sets) {
    for (const entry of set.words) {
      const key = wordKey(entry.word);
      if (home[key] === set.id && !place.has(key)) place.set(key, number++);
    }
  }
  return [...keys].sort((a, b) => place.get(a)! - place.get(b)!);
}

/** One row of data/words.json: for search, and for the wrong options of a question. */
export interface SatListWord {
  key: string;
  word: string;
  meaning: string;
  /** The set that teaches it. */
  set: string;
  partOfSpeech?: string;
  uzbek?: string;
  synonyms?: string[];
}

/** Every different word once, from the copy that teaches it. */
export function buildWordList(sets: readonly SatSetFile[], index: SatIndex): SatListWord[] {
  const byId = new Map(sets.map((set) => [set.id, set]));
  const keys = [...index.top, ...index.rest];
  return keys.map((key) => {
    const set = byId.get(index.home[key])!;
    const entry = set.words.find((one) => wordKey(one.word) === key)!;
    const row: SatListWord = { key, word: label(entry.word), meaning: entry.meaning, set: set.id };
    if (isReady(entry)) {
      row.partOfSpeech = entry.partOfSpeech;
      row.uzbek = entry.uzbek;
      if (entry.synonyms.length > 0) row.synonyms = entry.synonyms;
    }
    return row;
  });
}

/** "SAT Words 1": the part of the book and the number of the set. */
export function setName({ part, set }: Pick<SatSetInfo, "part" | "set">): string {
  return `${part === "college-panda" ? "College Panda" : "SAT Words"} ${set}`;
}
