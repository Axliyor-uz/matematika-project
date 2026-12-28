import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { findForm, isRightForm, isRightWord, typedAnswer } from "./check";
import { buildIndex, buildWordList, isReady, posClass, VOCAB_TOTAL, wordKey, type SatIndex, type SatListWord, type SatSetFile } from "./words";

const folder = path.join(import.meta.dirname, "data");
const read = <T,>(...names: string[]): T => JSON.parse(readFileSync(path.join(folder, ...names), "utf8"));

const index = read<SatIndex>("index.json");
const sets = index.sets.map((set) => read<SatSetFile>("sets", `${set.id}.json`));
const entries = sets.flatMap((set) => set.words);

describe("the SAT words", () => {
  it("are 56 sets of 25 words, and 1,305 different words with 300 in the top 300", () => {
    expect(readdirSync(path.join(folder, "sets")).sort()).toEqual(index.sets.map((set) => `${set.id}.json`).sort());
    expect(sets.every((set) => set.words.length === 25)).toBe(true);
    const words = new Set(entries.map((entry) => wordKey(entry.word)));
    expect({ words: words.size, sets: sets.length }).toEqual(VOCAB_TOTAL);
    expect(index.top).toHaveLength(300);
  });

  it("have an index and a list that fit the sets", () => {
    expect(index).toEqual(JSON.parse(JSON.stringify(buildIndex(sets))));
    expect(read<SatListWord[]>("words.json")).toEqual(JSON.parse(JSON.stringify(buildWordList(sets, index))));
  });

  it("have their form in the example, as a whole word", () => {
    const inWord = (char: string | undefined) => /[\p{L}\p{N}]/u.test(char ?? "");
    const lost = entries.filter(({ example, form }) => {
      const place = findForm(example, form);
      return !place || inWord(example[place[0] - 1]) || inWord(example[place[1]]);
    });
    expect(lost.map((entry) => entry.id)).toEqual([]);
  });

  it("can all be answered: the text of the hint is right", () => {
    const wrong = entries.filter((entry) => !isRightWord(typedAnswer(entry), entry) || !isRightForm(entry.form, entry));
    expect(wrong.map((entry) => entry.id)).toEqual([]);
  });

  it("are ready for a whole set or not at all, and a ready set is complete", () => {
    const ready = sets.filter((set) => set.words.every(isReady));
    expect(ready.map((set) => set.id)).toContain("st-01");
    for (const set of sets) if (!ready.includes(set)) expect(set.words.some(isReady), set.id).toBe(false);
    for (const set of ready) {
      for (const word of set.words) {
        // Uzbek in Latin script, with the letters oʻ and gʻ as on the rest of the site.
        expect(word.uzbek, word.id).not.toMatch(/[\u0400-\u04FF']/);
        expect(posClass(word.partOfSpeech!), word.id).not.toBe("other");
        expect(word.ipa, word.id).toMatch(/^\/[^/\s][^/]*\/$/);
      }
      // Two words of a set with the same Uzbek text could not be told apart in "recall".
      expect(new Set(set.words.map((word) => word.uzbek!.toLowerCase())).size, set.id).toBe(set.words.length);
    }
  });
});

describe("the size of the pages", () => {
  const root = path.join(import.meta.dirname, "../../..");
  const files = readdirSync(root, { recursive: true, encoding: "utf8" })
    .map((file) => file.split(path.sep).join("/"))
    .filter((file) => /\.tsx?$/.test(file) && !file.endsWith(".test.ts"));
  const using = (pattern: RegExp) => files.filter((file) => pattern.test(readFileSync(path.join(root, file), "utf8"))).sort();

  it("the index is loaded only by the vocabulary pages, never by the SAT hub", () => {
    expect(using(/\.\/data\/(index|words|sets)/)).toEqual(["content/sat/vocab/load.ts"]);
    expect(using(/vocab\/load["']/)).toEqual([
      "components/sat/vocab/actions.ts",
      "components/sat/vocab/hub.tsx",
      "components/sat/vocab/session.tsx",
      "components/sat/vocab/set-list.tsx",
      // On the server: the pages of a set get their finished text, and never load the index or the list of words.
      "components/sat/vocab/set-view.tsx",
    ]);
    expect(using(/vocab\/(hub|session|actions|set-list|set-view)["']/).filter((file) => !file.startsWith("app/"))).toEqual([]);
  });
});
