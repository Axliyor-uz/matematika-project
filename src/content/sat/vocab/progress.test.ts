import { describe, expect, it } from "vitest";
import { INTERVALS, nextReviews } from "./review";
import { answered, checked, met, startGroup } from "./group";
import { finishDay, nextGroupKeys, planKeys, REVIEW_LIMIT, teachable, todayOf, waitingKeys } from "./plan";
import {
  answerReview,
  closeGroup,
  dueKeys,
  EMPTY_SAT,
  finishGroup,
  forgotten,
  isStarted,
  KINDS,
  nextKind,
  openGroup,
  saveGroup,
  setPerDay,
  setPlan,
  startedToday,
  type SatState,
} from "./progress";
import type { SatIndex } from "./words";
import { random } from "./testing";

const today = "2026-12-28";

/** Twelve words in two sets. The second set is not ready. "w3" is in both. */
const keys = Array.from({ length: 12 }, (_, i) => `w${i + 1}`);
const index: SatIndex = {
  sets: [
    { id: "a", part: "sat-words", set: 1, title: "A", ready: true, keys: keys.slice(0, 6) },
    { id: "b", part: "sat-words", set: 2, title: "B", ready: false, keys: keys.slice(5) },
  ],
  home: Object.fromEntries(keys.map((key, i) => [key, i < 6 ? "a" : "b"])),
  top: ["w2", "w1", "w7"],
  rest: keys.filter((key) => !["w1", "w2", "w7"].includes(key)),
};

/** A group that learned all its words. */
function learned(words: readonly string[], when = today, knownKeys: readonly string[] = []): SatState {
  let group = startGroup(words);
  for (const key of words) group = checked(group, knownKeys.includes(key));
  while (group.phase === "meet") group = met(group, random(1));
  while (group.phase === "drill") group = answered(group, true, random(1));
  return finishGroup(openGroup(EMPTY_SAT, group, when), group, when);
}

describe("review of a learned word", () => {
  it("comes back after 1, 3, 7, 14 and 30 days", () => {
    let sat = learned(["w1"]);
    const days: (string | null)[] = [sat.words.w1.card.due];
    for (let guard = 0; sat.words.w1.card.due && guard < 9; guard++) {
      sat = answerReview(sat, "w1", { right: true, kind: "meaning", today: sat.words.w1.card.due });
      days.push(sat.words.w1.card.due);
    }
    expect(days).toEqual(["2026-12-29", "2027-01-01", "2027-01-08", "2027-01-22", "2027-02-21", null]);
    expect(INTERVALS).toEqual([1, 3, 7, 14, 30]);
  });

  it("starts again after a mistake", () => {
    let sat = learned(["w1"]);
    sat = answerReview(sat, "w1", { right: true, kind: "meaning", today: "2026-12-29" });
    sat = answerReview(sat, "w1", { right: true, kind: "gap", today: "2027-01-01" });
    expect(sat.words.w1.card.step).toBe(2);
    sat = answerReview(sat, "w1", { right: false, kind: "uzbek", today: "2027-01-08" });
    expect(sat.words.w1.card.step).toBe(0);
    expect(sat.words.w1.card.due).toBe("2027-01-09");
    // 3 answers in the drill, then 3 reviews.
    expect(sat.words.w1).toMatchObject({ tries: 6, wrong: 1, last: "uzbek" });
  });

  it("starts a word that was known after 7 days", () => {
    const sat = learned(["w1", "w2"], today, ["w2"]);
    expect(sat.words.w1.card.due).toBe("2026-12-29");
    expect(sat.words.w2.card.due).toBe("2027-01-04");
    expect(sat.words.w2.known).toBe(true);
    expect(sat.words.w1.known).toBe(false);
  });

  it("keeps the number of mistakes of the drill", () => {
    let group = startGroup(["w1"]);
    group = met(checked(group, false), random(1));
    group = answered(group, false, random(1));
    while (group.phase === "drill") group = answered(group, true, random(1));
    const sat = finishGroup(openGroup(EMPTY_SAT, group, today), group, today);
    expect(sat.words.w1).toMatchObject({ tries: 4, wrong: 1 });
  });

  it("keeps a finished group for the screen, and lets it go on request", () => {
    const sat = learned(["w1", "w2"]);
    expect(sat.open?.phase).toBe("done");
    expect(todayOf(sat, index, today).resume).toBe(false);
    expect(closeGroup(sat).open).toBeNull();
    // A group that is not finished stays.
    const open = openGroup(EMPTY_SAT, startGroup(["w1"]), today);
    expect(closeGroup(open)).toBe(open);
  });

  it("only changes a word that was started", () => {
    expect(answerReview(EMPTY_SAT, "w1", { right: true, kind: "gap", today })).toBe(EMPTY_SAT);
  });

  it("lists the words that are due, the oldest first", () => {
    const first = learned(["w1"], "2026-12-20");
    const second = learned(["w2"], "2026-12-25");
    const both: SatState = { ...first, words: { ...first.words, ...second.words } };
    expect(dueKeys(both, "2026-12-19")).toEqual([]);
    expect(dueKeys(both, "2026-12-25")).toEqual(["w1"]);
    expect(dueKeys(both, "2026-12-27")).toEqual(["w1", "w2"]);
  });
});

describe("the way a word is asked", () => {
  it("is never the same as the last one", () => {
    let last = null as (typeof KINDS)[number] | null;
    const seen: string[] = [];
    for (let i = 0; i < 9; i++) {
      const kind = nextKind(last);
      expect(kind).not.toBe(last);
      seen.push(kind);
      last = kind;
    }
    expect(seen.slice(0, 4)).toEqual(["meaning", "gap", "uzbek", "sound"]);
  });

  it("goes on with the sound after the last step of the drill", () => {
    expect(nextKind(learned(["w1"]).words.w1.last)).toBe("sound");
  });
});

describe("the plan", () => {
  it("has the top 300 first, also in “all words”", () => {
    expect(planKeys(index, "top300")).toEqual(["w2", "w1", "w7"]);
    expect(planKeys(index, "all").slice(0, 4)).toEqual(["w2", "w1", "w7", "w3"]);
    expect(planKeys(index, "all")).toHaveLength(12);
  });

  it("teaches only words of sets that are ready", () => {
    expect(teachable(index, "w1")).toBe(true);
    expect(teachable(index, "w7")).toBe(false);
  });

  it("does not teach a word again that was started or is in the open group", () => {
    const sat = { ...learned(["w2"]), plan: "all" as const };
    expect(isStarted(sat, "w2")).toBe(true);
    expect(waitingKeys(sat, index)).not.toContain("w2");
    const open = openGroup(EMPTY_SAT, startGroup(["w1", "w3"]), today);
    expect(isStarted(open, "w3")).toBe(true);
    expect(waitingKeys({ ...open, plan: "all" }, index)).not.toContain("w3");
  });

  it("makes the next group from the words that are ready, at most 5", () => {
    const sat = setPlan(setPerDay(EMPTY_SAT, 25), "all");
    expect(nextGroupKeys(sat, index, today)).toEqual(["w2", "w1", "w3", "w4", "w5"]);
    expect(nextGroupKeys(setPerDay(EMPTY_SAT, 5), index, today)).toEqual(["w2", "w1"]);
  });

  it("stops at the number of new words for the day", () => {
    let sat = setPlan(setPerDay(EMPTY_SAT, 5), "all");
    expect(todayOf(sat, index, today).newWords).toBe(5);
    sat = setPlan(setPerDay(learned(nextGroupKeys(sat, index, today)), 5), "all");
    expect(startedToday(sat, today)).toBe(5);
    expect(todayOf(sat, index, today).newWords).toBe(0);
    expect(nextGroupKeys(sat, index, today)).toEqual([]);
    // Tomorrow it is a new day.
    expect(todayOf(sat, index, "2026-12-29").newWords).toBe(1);
  });

  it("counts the words of a group that was left in the middle", () => {
    const sat = openGroup(setPerDay(EMPTY_SAT, 10), startGroup(["w1", "w2", "w3"]), today);
    expect(todayOf(sat, index, today)).toMatchObject({ resume: true });
    expect(startedToday(saveGroup(sat, checked(sat.open!, false)), today)).toBe(3);
  });

  it("says how many words are not ready yet", () => {
    expect(todayOf(setPlan(EMPTY_SAT, "all"), index, today).notReady).toBe(6);
    expect(todayOf(EMPTY_SAT, index, today).notReady).toBe(1);
  });
});

describe("too many reviews", () => {
  /** `count` words that are all due today. */
  function waiting(count: number): SatState {
    const words = Object.fromEntries(
      Array.from({ length: count }, (_, i) => {
        const key = `r${i}`;
        const word = learned(["w1"], "2026-12-01").words.w1;
        return [key, { ...word, card: { ...word.card, key } }];
      }),
    );
    return { ...EMPTY_SAT, words };
  }

  it("pauses new words when more than 60 wait", () => {
    expect(REVIEW_LIMIT).toBe(60);
    const all = (sat: SatState) => setPlan(sat, "all");
    // Six words of the plan are ready.
    expect(todayOf(all(waiting(60)), index, today)).toMatchObject({ reviews: 60, paused: false, newWords: 6 });
    expect(todayOf(all(waiting(61)), index, today)).toMatchObject({ reviews: 61, paused: true, newWords: 0 });
    expect(nextGroupKeys(all(waiting(61)), index, today)).toEqual([]);
    expect(nextGroupKeys(all(waiting(60)), index, today)).toHaveLength(5);
  });
});

describe("the day when the plan is finished", () => {
  const all = (perDay: 5 | 10 | 15 | 25) => setPlan(setPerDay(EMPTY_SAT, perDay), "all");

  it("counts the words that are left, a full day each", () => {
    // 12 words, 5 a day: 5 today, 5 tomorrow, 2 the day after.
    expect(finishDay(all(5), index, today)).toEqual({ day: "2026-12-30", days: 2 });
    expect(finishDay(all(10), index, today)).toEqual({ day: "2026-12-29", days: 1 });
    expect(finishDay(all(25), index, today)).toEqual({ day: today, days: 0 });
  });

  it("starts tomorrow when today is full", () => {
    const sat = openGroup(all(5), startGroup(["w2", "w1", "w7", "w3", "w4"]), today);
    // 7 words wait: 5 tomorrow, 2 the day after.
    expect(finishDay(sat, index, today)).toEqual({ day: "2026-12-30", days: 2 });
  });

  it("is null when nothing is left", () => {
    expect(finishDay({ ...EMPTY_SAT, plan: "top300", words: learned(["w2", "w1", "w7"]).words }, index, today)).toBeNull();
  });
});

describe("a word that was wrong in a quiz", () => {
  it("starts its reviews again tomorrow", () => {
    const sat = forgotten(learned(["w1", "w2"], today, ["w1"]), "w1", "2026-12-30");
    expect(sat.words.w1.card).toMatchObject({ step: 0, due: "2026-12-31" });
  });

  it("stays when it waits for today already, and a new word does not come into review", () => {
    const sat = learned(["w1"]);
    expect(forgotten(sat, "w1", "2026-12-29")).toBe(sat);
    expect(forgotten(sat, "w7", today)).toBe(sat);
  });
});

describe("the next reviews", () => {
  it("are the ones of the first day after today", () => {
    const sat = learned(["w1", "w2", "w3"], today, ["w3"]);
    const cards = Object.values(sat.words).map((word) => word.card);
    expect(nextReviews(cards, today)).toEqual({ day: "2026-12-29", count: 2 });
    expect(nextReviews(cards, "2026-12-29")).toEqual({ day: "2027-01-04", count: 1 });
    expect(nextReviews([], today)).toBeNull();
  });
});
