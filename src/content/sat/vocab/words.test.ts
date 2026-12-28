import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { editDistance, gapOf, hintText, isRightForm, isRightWord, reasonFor, typedAnswer } from "./check";
import { mayMeanTheSame, pickOptions } from "./options";
import { searchWords } from "./search";
import {
  answersFor,
  buildIndex,
  isReady,
  label,
  posClass,
  wordKey,
  type SatEntry,
  type SatListWord,
  type SatSetFile,
} from "./words";
import { random } from "./testing";

const entry = (changes: Partial<SatEntry> = {}): SatEntry => ({
  id: "x-01",
  word: "Substantiate",
  meaning: "To give evidence that proves a claim.",
  example: "You cannot substantiate so serious a charge with a single rumour.",
  form: "substantiate",
  synonyms: [],
  antonyms: [],
  top300: false,
  ...changes,
});

const set = (id: string, ...words: [string, boolean][]): SatSetFile => ({
  id,
  part: "sat-words",
  set: 1,
  title: id,
  words: words.map(([word, top300], i) => entry({ id: `${id}-${i}`, word, top300 })),
  passage: { title: "", subtitle: null, paragraphs: [] },
  quiz: [],
});

describe("the key of a word", () => {
  it("is the same for the same word in two sets", () => {
    expect(wordKey("Delegate (verb)")).toBe("delegate");
    expect(wordKey("Delegate")).toBe("delegate");
    expect(wordKey("To Stress")).toBe("stress");
    expect(wordKey("Capitalize (on)")).toBe("capitalize");
    expect(wordKey("  Well-Behaved ")).toBe("well-behaved");
  });

  it("is not the same for words with another meaning", () => {
    expect(wordKey("Appeal to")).not.toBe(wordKey("Appeal (to)"));
    expect(wordKey("Conflate with")).not.toBe(wordKey("Conflate"));
  });
});

describe("the word on the screen, and what may be typed", () => {
  it("drops a note about the kind of word, and keeps a part of the word", () => {
    expect(label("Delegate (verb)")).toBe("delegate");
    expect(label("Consummate (adj.)")).toBe("consummate");
    expect(label("Capitalize (on)")).toBe("capitalize (on)");
    expect(label("To Stress")).toBe("to stress");
  });

  it("accepts a word with and without its small part", () => {
    expect(answersFor("Capitalize (on)")).toEqual(["capitalize", "capitalize on"]);
    expect(answersFor("To Stress")).toEqual(["to stress", "stress"]);
    expect(answersFor("Attest to")).toEqual(["attest to"]);
  });

  it("types the longest form for a hint", () => {
    expect(typedAnswer({ word: "Capitalize (on)" })).toBe("capitalize on");
  });

  it("knows the kind of word, also in a phrase", () => {
    expect(posClass("verb")).toBe("verb");
    expect(posClass("phrasal verb")).toBe("verb");
    expect(posClass("adjective phrase")).toBe("adjective");
    expect(posClass("adverb")).toBe("adverb");
    expect(posClass("noun phrase")).toBe("noun");
    expect(posClass("preposition")).toBe("other");
  });
});

describe("checking what was typed", () => {
  it("does not mind capital letters, but spelling counts", () => {
    expect(isRightWord("Corroborate", { word: "Corroborate" })).toBe(true);
    expect(isRightWord("CORROBORATE ", { word: "Corroborate" })).toBe(true);
    expect(isRightWord("corobborate", { word: "Corroborate" })).toBe(false);
    expect(isRightWord("corroborat", { word: "Corroborate" })).toBe(false);
    expect(isRightWord("", { word: "Corroborate" })).toBe(false);
  });

  it("needs the whole phrase", () => {
    expect(isRightWord("attest to", { word: "Attest to" })).toBe(true);
    expect(isRightWord("attest", { word: "Attest to" })).toBe(false);
    expect(isRightWord("capitalize", { word: "Capitalize (on)" })).toBe(true);
    expect(isRightWord("Capitalize on", { word: "Capitalize (on)" })).toBe(true);
  });

  it("does not mind how a word with a hyphen is written, nor which apostrophe is used", () => {
    for (const typed of ["well-behaved", "well behaved", "wellbehaved"]) expect(isRightWord(typed, { word: "Well-Behaved" })).toBe(true);
    expect(isRightWord("behaved", { word: "Well-Behaved" })).toBe(false);
    expect(isRightForm("one's", { form: "one’s" })).toBe(true);
    expect(isRightForm("ones", { form: "one’s" })).toBe(false);
  });

  it("shows half of the letters first, and then the whole word", () => {
    expect(hintText("annul", 1)).toBe("ann··");
    expect(hintText("annul", 2)).toBe("annul");
  });

  it("wants the form of the sentence in the gap", () => {
    const e = entry({ word: "Substantiated", form: "substantiated" });
    expect(isRightForm("Substantiated", e)).toBe(true);
    expect(isRightForm("substantiate", e)).toBe(false);
  });

  it("cuts the form out of the example, and leaves the rest", () => {
    expect(gapOf(entry())).toEqual({
      before: "You cannot ",
      form: "substantiate",
      after: " so serious a charge with a single rumour.",
    });
    expect(gapOf(entry({ form: "missing" }))).toBeNull();
  });

  it("counts the letters that are different", () => {
    expect(editDistance("corroborate", "corobborate")).toBe(2);
    expect(editDistance("same", "same")).toBe(0);
  });
});

describe("the line after a mistake", () => {
  const word = { ...entry({ word: "Corroborate", form: "corroborate", meaning: "To support a claim." }), tip: "co- = together." };

  it("says what the chosen word means", () => {
    const line = reasonFor(word, "choose", { typed: null, chosen: { word: "nullify", meaning: "To cancel something." } });
    expect(line).toEqual({ kind: "means", word: "nullify", meaning: "to cancel something" });
  });

  it("says that the spelling was close", () => {
    expect(reasonFor(word, "type", { typed: "corobborate" })).toEqual({ kind: "spelling", typed: "corobborate" });
  });

  it("says which form the sentence needs", () => {
    const e = { ...entry({ word: "Fluctuate", form: "fluctuates" }), tip: "A tip." };
    expect(reasonFor(e, "gap", { typed: "fluctuate" })).toEqual({ kind: "form", form: "fluctuates" });
  });

  it("gives the tip for anything else, also when the answer was shown", () => {
    expect(reasonFor(word, "type", { typed: "nullify" })).toEqual({ kind: "tip", tip: "co- = together." });
    expect(reasonFor(word, "type", { typed: null, helped: true })).toEqual({ kind: "tip", tip: "co- = together." });
    expect(reasonFor(word, "type", { typed: "corroborat", helped: true })).toEqual({ kind: "tip", tip: "co- = together." });
  });
});

describe("the index of the sets", () => {
  const sets = [set("a", ["Alpha", false], ["Beta (verb)", false]), set("b", ["beta", false], ["Gamma", true])];

  it("gives a word in two sets one home, one place and one key", () => {
    const index = buildIndex(sets);
    expect(index.sets.map((one) => one.keys)).toEqual([["alpha", "beta"], ["beta", "gamma"]]);
    expect(index.home).toEqual({ alpha: "a", beta: "a", gamma: "b" });
    expect(index.top).toEqual(["gamma"]);
    expect(index.rest).toEqual(["alpha", "beta"]);
  });

  it("teaches a word from the copy that is in the top 300", () => {
    const index = buildIndex([set("a", ["Beta", false]), set("b", ["Beta", true])]);
    expect(index.home.beta).toBe("b");
    expect(index.top).toEqual(["beta"]);
  });

  it("says a set is ready only when all words are", () => {
    const ready = (word: string) => ({ ...entry({ word }), uzbek: "u", partOfSpeech: "verb", ipa: "/a/", tip: "t" });
    const full = { ...set("c"), words: [ready("one"), ready("two")] };
    const part = { ...set("d"), words: [ready("one"), entry({ word: "two" })] };
    expect(full.words.every(isReady)).toBe(true);
    expect(buildIndex([full, part]).sets.map((one) => one.ready)).toEqual([true, false]);
  });
});

describe("the wrong options", () => {
  /** The real words of the first set, so the test shows what the learner sees. */
  const file: SatSetFile = JSON.parse(readFileSync(path.join(import.meta.dirname, "data", "sets", "st-01.json"), "utf8"));
  const pool: SatListWord[] = file.words.map((word) => ({
    key: wordKey(word.word),
    word: label(word.word),
    meaning: word.meaning,
    set: file.id,
    partOfSpeech: word.partOfSpeech,
    synonyms: word.synonyms,
  }));
  const named = (key: string) => pool.find((word) => word.key === key)!;

  it("have the same kind of word, and never the answer twice", () => {
    for (const answer of pool) {
      const options = pickOptions(answer, pool, random(7));
      if (!options) continue;
      expect(options).toHaveLength(4);
      expect(options.filter((one) => one.key === answer.key)).toHaveLength(1);
      expect(new Set(options.map((one) => one.key)).size).toBe(4);
      for (const one of options) expect(posClass(one.partOfSpeech!), answer.key).toBe(posClass(answer.partOfSpeech!));
    }
  });

  it("are never a synonym, a word of the same family or a word with almost the same meaning", () => {
    for (const answer of pool) {
      for (let seed = 1; seed <= 30; seed++) {
        const options = pickOptions(answer, pool, random(seed)) ?? [];
        for (const one of options) if (one.key !== answer.key) expect(mayMeanTheSame(answer, one), `${answer.key} / ${one.key}`).toBe(false);
      }
    }
  });

  it("leave out the words that could also be right", () => {
    // “confirm” is a synonym of corroborate, and substantial is of the family of substantiate.
    expect(mayMeanTheSame(named("corroborate"), named("confirmed"))).toBe(true);
    expect(mayMeanTheSame(named("substantiate"), named("substantial"))).toBe(true);
    expect(mayMeanTheSame(named("substantiate"), named("substantiated"))).toBe(true);
    // They share “claim” and “evidence”.
    expect(mayMeanTheSame(named("substantiate"), named("corroborate"))).toBe(true);
    expect(mayMeanTheSame(named("sponsor"), named("annul"))).toBe(false);
  });

  it("are different on every try, and the answer is not always in the same place", () => {
    const answer = named("sponsor");
    const places = new Set<number>();
    for (let seed = 1; seed <= 40; seed++) places.add(pickOptions(answer, pool, random(seed))!.findIndex((one) => one.key === "sponsor"));
    expect(places.size).toBeGreaterThan(1);
  });

  it("are not made when there are too few words of the same kind", () => {
    expect(pickOptions(named("sponsor"), pool.slice(0, 5), random(1))).toBeNull();
    expect(pickOptions({ ...named("sponsor"), partOfSpeech: undefined }, pool, random(1))).toBeNull();
  });
});

describe("search", () => {
  const row = (word: string, meaning: string, uzbek?: string): SatListWord => ({ key: word, word, meaning, set: "a", uzbek });
  const words = [
    row("corroborate", "To support a claim with evidence.", "boshqa dalil bilan tasdiqlamoq"),
    row("confirmed", "Shown to be true.", "tasdiqlangan"),
    row("unconfirmed", "Not shown to be true."),
    row("annul", "To cancel something officially."),
  ];

  it("puts the word itself first, then words that begin like it, then words that have it inside", () => {
    expect(searchWords(words, "confirmed").map((word) => word.word)).toEqual(["confirmed", "unconfirmed"]);
    expect(searchWords(words, "conf").map((word) => word.word)).toEqual(["confirmed", "unconfirmed"]);
  });

  it("finds a word by its Uzbek text and by its meaning", () => {
    expect(searchWords(words, "tasdiq").map((word) => word.word)).toEqual(["confirmed", "corroborate"]);
    expect(searchWords(words, "cancel").map((word) => word.word)).toEqual(["annul"]);
  });

  it("does not mind capital letters, and waits for 2 letters", () => {
    expect(searchWords(words, "ANNUL")).toHaveLength(1);
    expect(searchWords(words, "a")).toEqual([]);
    expect(searchWords(words, "  ")).toEqual([]);
  });
});
