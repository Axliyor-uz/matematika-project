import { describe, expect, it } from "vitest";
import index from "./data/index.json";
import { answerQuiz, EMPTY_SETS, finishStep, nextStep, openPicks, progressOf, setOrder, setToContinue, type SetsState } from "./steps";
import type { SatIndex } from "./words";

const order = setOrder(index as SatIndex);
const answers = [1, 0, 3];
const quiz = (state: SetsState, id: string, picks: number[]) => picks.reduce((now, pick) => answerQuiz(now, id, pick, answers), state);

describe("the steps of a set", () => {
  it("are the words, the passage and the quiz", () => {
    let state = EMPTY_SETS;
    expect(nextStep(progressOf(state, "st-01"))).toBe("words");
    state = finishStep(state, "st-01", "words");
    expect(nextStep(progressOf(state, "st-01"))).toBe("passage");
    state = finishStep(state, "st-01", "passage");
    expect(nextStep(progressOf(state, "st-01"))).toBe("quiz");
    state = quiz(state, "st-01", [1, 0, 3]);
    expect(nextStep(progressOf(state, "st-01"))).toBeNull();
  });

  it("do not send the learner back to a step that was skipped", () => {
    expect(nextStep(progressOf(finishStep(EMPTY_SETS, "st-01", "passage"), "st-01"))).toBe("quiz");
    expect(nextStep(progressOf(quiz(EMPTY_SETS, "st-01", [2]), "st-01"))).toBe("quiz");
  });
});

describe("the quiz", () => {
  it("goes on where it was left", () => {
    const state = quiz(EMPTY_SETS, "cp-02", [1, -1]);
    expect(openPicks(state, "cp-02", 3)).toEqual([1, -1]);
    expect(progressOf(state, "cp-02").best).toBeNull();
  });

  it("keeps the best result, and starts again after the end", () => {
    let state = quiz(EMPTY_SETS, "cp-02", [1, 0, 0]);
    expect(progressOf(state, "cp-02")).toMatchObject({ picks: [], best: { right: 2, total: 3 } });
    state = quiz(state, "cp-02", [0, 1, 0]);
    expect(progressOf(state, "cp-02").best).toEqual({ right: 2, total: 3 });
    state = quiz(state, "cp-02", [1, 0, 3]);
    expect(progressOf(state, "cp-02").best).toEqual({ right: 3, total: 3 });
  });
});

describe("the set to go on with", () => {
  const finished = (state: SetsState, id: string) => quiz(state, id, [1, 0, 3]);

  it("is SAT Words 1 at the start, and College Panda comes after SAT Words", () => {
    expect(setToContinue(EMPTY_SETS, order)).toMatchObject({ set: { id: "st-01" }, step: "words" });
    expect(order).toHaveLength(56);
    expect([order[39].id, order[40].id, order[55].id]).toEqual(["st-40", "cp-01", "cp-16"]);
  });

  it("is the last one that was used, and then the next one", () => {
    let state = finishStep(EMPTY_SETS, "st-05", "words");
    expect(setToContinue(state, order)).toMatchObject({ set: { id: "st-05" }, step: "passage" });
    state = finished(state, "st-05");
    expect(setToContinue(state, order)).toMatchObject({ set: { id: "st-06" }, step: "words" });
  });

  it("goes back to the sets that were left out, and ends", () => {
    let state = order.slice(1).reduce((now, set) => finished(now, set.id), EMPTY_SETS);
    expect(setToContinue(state, order)).toMatchObject({ set: { id: "st-01" } });
    state = finished(state, "st-01");
    expect(setToContinue(state, order)).toBeNull();
  });
});
