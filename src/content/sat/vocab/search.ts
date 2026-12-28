/** Search in the list of all SAT words. Pure functions. */
import type { SatListWord } from "./words";

const plain = (text: string) => text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f\u02bb\u02bc'’]/g, "");

/**
 * Words that match the query, the best first: the word itself, then words that begin like it,
 * then words that have it inside, then a match in the Uzbek text or in the meaning.
 */
export function searchWords(words: readonly SatListWord[], query: string, most = 20): SatListWord[] {
  const wanted = plain(query).trim();
  if (wanted.length < 2) return [];
  const scored: { word: SatListWord; score: number }[] = [];
  for (const word of words) {
    const name = plain(word.word);
    let score = 0;
    if (name === wanted) score = 5;
    else if (name.startsWith(wanted)) score = 4;
    else if (name.includes(wanted)) score = 3;
    else if (word.uzbek && plain(word.uzbek).includes(wanted)) score = 2;
    else if (plain(word.meaning).includes(wanted)) score = 1;
    if (score > 0) scored.push({ word, score });
  }
  return scored
    .sort((a, b) => b.score - a.score || a.word.word.localeCompare(b.word.word))
    .slice(0, most)
    .map(({ word }) => word);
}
