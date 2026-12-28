/** The wrong options of a question "Which word means …?". Pure functions. */
import { posClass, wordKey, type SatListWord } from "./words";

/** Words that say little about the meaning. */
const COMMON = new Set(
  "about after again also another because been before being between both could does each from have having into just made make makes more most much must only other over same some something someone than that their them then there these they this those through under used using very were what when where which while with without would your".split(
    " ",
  ),
);

/** The first letters of the words that carry the meaning: "evidence", "evident" and "evidently" are one. */
function stems(text: string): Set<string> {
  const words = text.toLowerCase().match(/[a-z]{4,}/g) ?? [];
  return new Set(words.filter((word) => !COMMON.has(word)).map((word) => word.slice(0, 5)));
}

/** "substantiate" and "substantial" start in the same way, so a learner could mix them up. */
function sameFamily(a: string, b: string): boolean {
  let length = 0;
  while (length < a.length && length < b.length && a[length] === b[length]) length++;
  return a === b || length >= 6;
}

/** The word and its listed synonyms, as keys. */
const names = (word: SatListWord) => [word.key, ...(word.synonyms ?? []).map(wordKey)];

/**
 * True when the two could both be right for one meaning: a synonym in either list, a word of the same
 * family, or a meaning that says almost the same (two of the same important words).
 */
export function mayMeanTheSame(a: SatListWord, b: SatListWord): boolean {
  if (names(a).some((x) => names(b).some((y) => sameFamily(x, y)))) return true;
  const other = stems(b.meaning);
  let shared = 0;
  for (const stem of stems(a.meaning)) if (other.has(stem)) shared++;
  return shared >= 2;
}

/** Fisher-Yates. `random` gives a number from 0 up to, but not including, 1. */
export function shuffled<T>(list: readonly T[], random: () => number): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** The options of a question: the answer and three words of the same kind that cannot also be right. */
export function pickOptions(
  answer: SatListWord,
  pool: readonly SatListWord[],
  random: () => number,
  count = 4,
): SatListWord[] | null {
  if (!answer.partOfSpeech) return null;
  const kind = posClass(answer.partOfSpeech);
  const wrong = pool.filter(
    (word) =>
      word.key !== answer.key &&
      word.partOfSpeech !== undefined &&
      posClass(word.partOfSpeech) === kind &&
      !mayMeanTheSame(answer, word),
  );
  if (wrong.length < count - 1) return null;

  const chosen: SatListWord[] = [];
  for (const word of shuffled(wrong, random)) {
    // The three wrong words must not be near each other either: that would look like one answer twice.
    if (chosen.every((other) => !sameFamily(other.key, word.key))) chosen.push(word);
    if (chosen.length === count - 1) break;
  }
  if (chosen.length < count - 1) return null;
  return shuffled([answer, ...chosen], random);
}
