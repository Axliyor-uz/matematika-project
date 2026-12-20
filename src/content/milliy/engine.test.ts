import { describe, expect, it } from "vitest";
import { locales } from "@/i18n/config";
import {
  allSlots,
  bank,
  breakdown,
  gradeFor,
  isCorrect,
  milliyQuestion,
  nextGrade,
  paperSlots,
  parseNumber,
  slotAnswer,
  sumBalls,
} from "./engine";

/* The JSON is edited by hand: these checks are its validator. */
describe("milliy-math.json", () => {
  it("has unique question ids", () => {
    const ids = bank.questions.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("translates every text into every language", () => {
    const texts = bank.questions.flatMap((q) => [
      q.skill,
      q.prompt,
      q.explanation,
      ...(q.type === "match" ? q.items.map((i) => i.prompt) : []),
    ]);
    for (const t of [...texts, ...bank.papers.map((p) => p.title), ...bank.topics.map((t) => t.name)]) {
      for (const l of locales) expect(t[l]?.trim(), JSON.stringify(t)).toBeTruthy();
    }
  });

  it("has well-formed answers", () => {
    for (const q of bank.questions) {
      if (q.type === "choice") expect(["A", "B", "C", "D"]).toContain(q.answer);
      if (q.type === "match") {
        const letters = "ABCDEF".slice(0, q.options.length).split("");
        for (const it of q.items) expect(letters).toContain(it.answer);
      }
      if (q.type === "open") expect(parseNumber(q.answer), q.id).not.toBeNull();
    }
  });

  it("only uses known topics and sections", () => {
    const topics = bank.topics.map((t) => t.key);
    for (const q of bank.questions) {
      expect(topics).toContain(q.topic);
      expect(["Y-1", "Y-2", "O"]).toContain(q.section);
    }
  });

  it("papers point at existing questions", () => {
    for (const p of bank.papers) for (const id of p.questions) expect(milliyQuestion(id), id).toBeDefined();
  });

  it("a full paper is the DTM layout: 32 + 3 + 10 slots worth exactly 100", () => {
    for (const p of bank.papers.filter((x) => x.kind === "full")) {
      const slots = paperSlots(p);
      expect(slots).toHaveLength(45);
      expect(slots.filter((s) => s.section === "Y-1")).toHaveLength(32);
      expect(slots.filter((s) => s.section === "Y-2")).toHaveLength(3);
      expect(slots.filter((s) => s.section === "O")).toHaveLength(10);
      expect(sumBalls(slots)).toBe(100);
    }
  });

  it("grades are ordered highest first", () => {
    const mins = bank.grades.map((g) => g.min);
    expect([...mins].sort((a, b) => b - a)).toEqual(mins);
  });
});

describe("grading", () => {
  const slot = (id: string, item = -1) => allSlots.find((s) => s.question.id === id && s.item === item)!;

  it("closed questions match the letter", () => {
    expect(isCorrect(slot("q01"), "A")).toBe(true);
    expect(isCorrect(slot("q01"), "a")).toBe(true);
    expect(isCorrect(slot("q01"), "B")).toBe(false);
    expect(isCorrect(slot("q01"), "")).toBe(false);
  });

  it("a block grades each item on its own", () => {
    expect(isCorrect(slot("q33", 0), "B")).toBe(true);
    expect(isCorrect(slot("q33", 1), "B")).toBe(false);
    expect(slotAnswer(slot("q33", 2))).toBe("E");
  });

  it("open answers accept equal numbers and close decimals", () => {
    const q45 = slot("q45"); // 2/15
    expect(isCorrect(q45, "2/15")).toBe(true);
    expect(isCorrect(q45, "4/30")).toBe(true);
    expect(isCorrect(q45, "0,13")).toBe(true);
    expect(isCorrect(q45, "0.133")).toBe(true);
    expect(isCorrect(q45, "0.1")).toBe(false);
    expect(isCorrect(q45, "0.14")).toBe(false);
    expect(isCorrect(slot("q39"), "210")).toBe(true);
    expect(isCorrect(slot("q39"), "210.0")).toBe(true);
    expect(isCorrect(slot("q39"), "abc")).toBe(false);
  });
});

describe("scoring", () => {
  const full = bank.papers.find((p) => p.kind === "full")!;
  const slots = paperSlots(full);
  const all = Object.fromEntries(slots.map((s) => [s.key, slotAnswer(s)]));

  it("all right is 100, nothing is 0", () => {
    expect(breakdown(slots, all).score).toBe(100);
    expect(breakdown(slots, {}).score).toBe(0);
  });

  it("splits balls by section and topic", () => {
    const b = breakdown(slots, all);
    expect(b.sections["Y-1"].max).toBe(61.4);
    expect(b.sections["Y-2"].max).toBe(6.6);
    expect(b.sections.O.max).toBe(32);
    const topicTotal = Object.values(b.topics).reduce((s, t) => s + t.max, 0);
    expect(Math.round(topicTotal * 10) / 10).toBe(100);
  });

  it("a mini paper is scaled to 100", () => {
    const mini = bank.papers.find((p) => p.kind === "mini")!;
    const s = paperSlots(mini);
    const first = { [s[0].key]: slotAnswer(s[0]) };
    const b = breakdown(s, first);
    expect(b.score).toBeCloseTo((s[0].ball / sumBalls(s)) * 100, 0);
  });
});

describe("certificate grade", () => {
  it("maps scores to grades", () => {
    expect(gradeFor(100)?.grade).toBe("A+");
    expect(gradeFor(70)?.grade).toBe("A+");
    expect(gradeFor(69.9)?.grade).toBe("A");
    expect(gradeFor(46)?.grade).toBe("C");
    expect(gradeFor(45.9)).toBeNull();
  });

  it("names the next grade and the gap", () => {
    expect(nextGrade(62.4)).toEqual({ grade: { grade: "A", min: 65 }, missing: 2.6 });
    expect(nextGrade(30)?.grade.grade).toBe("C");
    expect(nextGrade(75)).toBeNull();
  });
});
