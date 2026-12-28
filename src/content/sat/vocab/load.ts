/**
 * Loads SAT data in the browser, only when a page needs it. The small index comes with the page. A set is
 * a file of its own, and the list of all words is one more file: both are loaded on demand, and kept.
 * Only the vocabulary pages import this file: the SAT hub must not carry the index.
 */
import index from "./data/index.json";
import { isReady, wordKey, type ReadyEntry, type SatIndex, type SatListWord, type SatSetFile } from "./words";

export const SAT_INDEX = index as SatIndex;

const sets = new Map<string, Promise<SatSetFile>>();
let words: Promise<SatListWord[]> | null = null;

/** One set. It is a file of about 15 KB. */
export function loadSet(id: string): Promise<SatSetFile> {
  let load = sets.get(id);
  if (!load) {
    // The id is in a file name, so only a known set is loaded.
    if (!SAT_INDEX.sets.some((set) => set.id === id)) return Promise.reject(new Error(`There is no SAT set "${id}".`));
    load = import(`./data/sets/${id}.json`).then((module) => module.default as SatSetFile);
    // A failed load must not be kept: the next try can work.
    load.catch(() => sets.delete(id));
    sets.set(id, load);
  }
  return load;
}

/** Every different word, for search and for the wrong options. About 150 KB. */
export function loadWordList(): Promise<SatListWord[]> {
  if (!words) {
    words = import("./data/words.json").then((module) => module.default as SatListWord[]);
    words.catch(() => (words = null));
  }
  return words;
}

/** The words that the learning steps use, by key. A word without Uzbek, IPA and tip is left out. */
export async function loadEntries(keys: readonly string[]): Promise<Map<string, ReadyEntry>> {
  const homes = [...new Set(keys.map((key) => SAT_INDEX.home[key]).filter((id): id is string => id !== undefined))];
  const files = await Promise.all(homes.map(loadSet));
  const entries = new Map<string, ReadyEntry>();
  for (const file of files) {
    for (const entry of file.words) {
      const key = wordKey(entry.word);
      if (keys.includes(key) && SAT_INDEX.home[key] === file.id && isReady(entry)) entries.set(key, entry);
    }
  }
  return entries;
}
