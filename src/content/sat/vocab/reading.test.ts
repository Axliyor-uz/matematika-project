import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ABOUT } from "./about";
import { corrected, MISPRINTS } from "./misprints";
import { buildPassage, buildQuiz, glossOf, paragraphText, readingTime } from "./reading";
import type { SatListWord, SatSetFile } from "./words";

const folder = path.join(import.meta.dirname, "data");
const read = <T,>(...names: string[]): T => JSON.parse(readFileSync(path.join(folder, ...names), "utf8"));
const all = read<SatListWord[]>("words.json");
const printed = readdirSync(path.join(folder, "sets")).map((name) => read<SatSetFile>("sets", name));
const sets = printed.map(corrected);
const setOf = (id: string) => sets.find((set) => set.id === id)!;
const gloss = (id: string, text: string) => glossOf(text, setOf(id).words, all)?.word;

describe("the word behind a word of a text", () => {
  it("is found in another form, in a part of a phrase, and in the same family", () => {
    expect(gloss("st-01", "substantiated")).toBe("substantiated");
    expect(gloss("st-01", "nullified")).toBe("nullify");
    expect(gloss("st-01", "authenticated")).toBe("authenticated by");
    expect(gloss("st-27", "attributed to")).toBe("attributed");
    expect(gloss("cp-01", "Sophisticated")).toBe("sophisticated");
    expect(gloss("cp-01", "vexed")).toBe("vexing");
    expect(gloss("cp-11", "permeation")).toBe("permeate");
    expect(gloss("st-11", "appeal")).toBe("appeal (to)");
  });

  it("can come from another set, but the own set is first", () => {
    expect(gloss("cp-01", "inevitable")).toBe("inevitable");
    expect(gloss("cp-14", "gregariousness")).toBe("gregarious");
    expect(gloss("st-16", "alluding")).toMatch(/^allude/);
  });

  it("is null for a word that is not in the book", () => {
    expect(gloss("st-01", "banana")).toBeUndefined();
  });
});

describe("the passages and the quizzes", () => {
  it("have a meaning for every marked word and every option", () => {
    for (const set of sets) {
      const { paragraphs } = buildPassage(set, all);
      const marked = paragraphs.flat().filter((piece) => typeof piece !== "string");
      expect(marked.length, set.id).toBeGreaterThanOrEqual(8);
      // Nothing is lost, and no star is left in the text.
      expect(paragraphs.map(paragraphText)).toEqual(set.passage.paragraphs.map((text) => text.replaceAll("*", "")));
      expect(paragraphs.map(paragraphText).join("")).not.toContain("*");
      expect(buildQuiz(set, all), set.id).toHaveLength(set.id === "cp-15" ? 9 : 10);
    }
  });

  it("have one gap and four different options in every question", () => {
    for (const set of sets) {
      for (const { question, options, answer } of set.quiz) {
        expect(question.split("___"), question).toHaveLength(2);
        expect(new Set(options).size, question).toBe(4);
        expect(options[answer], question).toBeDefined();
      }
    }
  });

  it("use the right answers where the key of the book is wrong", () => {
    const answers = buildQuiz(setOf("st-19"), all).map(({ options, answer }) => options[answer].text);
    expect(answers.slice(5, 7)).toEqual(["defunct", "repository"]);
  });

  it("have a line in Uzbek about every passage", () => {
    expect(Object.keys(ABOUT).sort()).toEqual(sets.map((set) => set.id).sort());
    // The letters oʻ and gʻ and the sign ʼ, as on the rest of the site.
    for (const text of Object.values(ABOUT)) expect(text).not.toMatch(/['‘’`\u0400-\u04FF]/);
  });

  it("say how long a passage is", () => {
    expect(readingTime(setOf("st-01"))).toBe(3);
  });
});

describe("the misprints of the book", () => {
  it("are all still in the data, one time each", () => {
    for (const [id, fixes] of Object.entries(MISPRINTS)) {
      const text = printed.find((set) => set.id === id)!.passage.paragraphs.join("\n");
      for (const [wrong] of fixes) expect(text.split(wrong), `${id}: ${wrong}`).toHaveLength(2);
    }
  });

  it("are corrected when a set is read", () => {
    const text = (id: string) => setOf(id).passage.paragraphs.join(" ");
    expect(text("st-14")).toContain("many *reluctantly* *acquiesced*, learning");
    expect(text("st-18")).toContain("by *accretion*, tiny additions");
    expect(text("st-25")).toContain("will *hamper* your efforts");
  });
});
