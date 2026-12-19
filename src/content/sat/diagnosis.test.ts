import { describe, expect, it } from "vitest";
import { currentScore, diagnose, levelOf, levelSummary, mastery } from "./diagnosis";
import type { SatAttempt } from "./types";

const attempt = (over: Partial<SatAttempt>): SatAttempt => ({
  id: "a",
  testId: "t",
  testTitle: "T",
  startedAt: 0,
  finishedAt: 0,
  route: "harder",
  module1: [],
  module2: [],
  answers: {},
  flagged: [],
  seconds: {},
  correct: 0,
  total: 0,
  band: { lower: 500, upper: 540 },
  ...over,
});

describe("level", () => {
  it("weights the newest sittings most", () => {
    const list = [600, 500, 400].map((s) => attempt({ band: { lower: s, upper: s } }));
    // (600*3 + 500*2 + 400*1) / 6 = 533 -> 530
    expect(currentScore(list)).toBe(530);
    expect(currentScore([])).toBeNull();
  });
  it("places scores on the ladder", () => {
    expect(levelOf(200).key).toBe("foundation");
    expect(levelOf(490).key).toBe("developing");
    expect(levelOf(500).key).toBe("proficient");
    expect(levelOf(800).key).toBe("expert");
  });
  it("reports change and distance to the next level", () => {
    const s = levelSummary([attempt({ band: { lower: 560, upper: 580 } }), attempt({ band: { lower: 440, upper: 460 } })])!;
    expect(s.change).toBe(120);
    expect(s.level.key).toBe("proficient");
    expect(s.toNext).toBe(600 - s.score);
  });
});

describe("diagnose", () => {
  it("needs three answers before judging", () => {
    expect(mastery(2, 2)).toBe("unknown");
    expect(mastery(3, 3)).toBe("strong");
    expect(mastery(2, 3)).toBe("okay");
    expect(mastery(1, 3)).toBe("weak");
  });
  it("tallies by domain, separates blanks from wrong answers and finds what to redo", () => {
    const a = attempt({
      module1: ["alg-01", "alg-02", "geo-01"],
      module2: ["geo-03"],
      answers: { "alg-01": "B", "alg-02": "100", "geo-01": "B" },
    });
    const d = diagnose([a]);
    expect(d.overall).toMatchObject({ correct: 2, wrong: 1, blank: 1, total: 4 });
    expect(d.domains.find((x) => x.domain === "algebra")).toMatchObject({ correct: 1, total: 2 });
    expect(d.mistakes.map((m) => m.q.id).sort()).toEqual(["alg-02", "geo-03"]);
    expect(d.pattern).toBe("blanks");
  });
  it("counts only a question's latest outcome as a mistake", () => {
    const older = attempt({ module1: ["alg-01"], answers: { "alg-01": "A" } });
    const newer = attempt({ module1: ["alg-01"], answers: { "alg-01": "B" } });
    expect(diagnose([newer, older]).mistakes).toHaveLength(0);
    expect(diagnose([older, newer]).mistakes).toHaveLength(1);
  });
});

describe("skill order", () => {
  it("lists judged weak skills before skills with too little data", () => {
    const a = attempt({
      module1: ["geo-04", "geo-07", "geo-09", "geo-10", "alg-01"],
      answers: { "geo-04": "A", "geo-07": "A", "geo-09": "1", "geo-10": "B", "alg-01": "A" },
    });
    const [first, ...rest] = diagnose([a]).skills;
    expect(first.skill).toBe("Circles");
    expect(first.mastery).toBe("weak");
    expect(rest.at(-1)?.mastery).toBe("unknown");
  });
});
