import { describe, expect, it } from "vitest";
import { assemble, cleanTyped, isCorrect, maxPerModule, sampleTests, scoreBand } from "./engine";
import { satQuestion, satQuestions } from "./questions";

const q = (id: string) => satQuestion(id)!;

describe("sat question bank", () => {
  it("has unique ids and valid answers", () => {
    expect(new Set(satQuestions.map((x) => x.id)).size).toBe(satQuestions.length);
    for (const x of satQuestions) {
      if (x.choices) expect(["A", "B", "C", "D"]).toContain(x.answer);
      else expect(isCorrect(x, x.answer)).toBe(true);
    }
  });
});

describe("isCorrect", () => {
  it("grades multiple choice by letter", () => {
    expect(isCorrect(q("alg-01"), "B")).toBe(true);
    expect(isCorrect(q("alg-01"), "A")).toBe(false);
    expect(isCorrect(q("alg-01"), "")).toBe(false);
  });
  it("accepts equivalent typed answers", () => {
    expect(isCorrect(q("alg-10"), "84/5")).toBe(true);
    expect(isCorrect(q("alg-10"), "16.8")).toBe(true);
    expect(isCorrect(q("alg-10"), "168/10")).toBe(true);
    expect(isCorrect(q("alg-10"), "16")).toBe(false);
    expect(isCorrect(q("alg-06"), "-1")).toBe(true);
    expect(isCorrect(q("alg-06"), "1")).toBe(false);
  });
  it("limits what can be typed", () => {
    expect(cleanTyped("12a3.4567")).toBe("123.4");
    expect(cleanTyped("-1-2")).toBe("-12");
  });
});

describe("scoreBand", () => {
  it("spans 200 to 800 on the harder route", () => {
    expect(scoreBand("harder", 0, 24)).toEqual({ lower: 200, upper: 200 });
    expect(scoreBand("harder", 24, 24)).toEqual({ lower: 790, upper: 800 });
  });
  it("caps the easier route", () => {
    expect(scoreBand("easier", 24, 24)).toEqual({ lower: 590, upper: 590 });
  });
  it("does not depend on test length", () => {
    expect(scoreBand("harder", 6, 12)).toEqual(scoreBand("harder", 12, 24));
  });
});

describe("assemble", () => {
  it("never repeats a question across modules", () => {
    for (const t of sampleTests) {
      const ids = [...t.module1, ...t.easier, ...t.harder];
      expect(new Set(ids).size).toBe(ids.length);
      expect(t.module1.length).toBe(t.easier.length);
      expect(t.module1.length).toBe(t.harder.length);
    }
  });
  it("makes the harder module harder than the easier one", () => {
    const { easier, harder } = assemble(["algebra", "advanced", "data", "geometry"], 12, 1);
    const weight = (ids: string[]) =>
      ids.reduce((s, id) => s + ["easy", "medium", "hard"].indexOf(q(id).difficulty), 0);
    expect(weight(harder)).toBeGreaterThan(weight(easier));
  });
  it("respects what a domain can fill", () => {
    expect(maxPerModule(["geometry"])).toBe(4);
    const t = assemble(["geometry"], 10, 3);
    expect(t.module1.length).toBe(4);
    expect([...t.module1, ...t.easier, ...t.harder].every((id) => q(id).domain === "geometry")).toBe(true);
  });
});
