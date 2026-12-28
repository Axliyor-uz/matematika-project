import { describe, expect, it } from "vitest";
import {
  answered,
  checked,
  comeBack,
  currentKey,
  drillPlace,
  drillQueue,
  met,
  noteCheck,
  startGroup,
  stepOf,
  type DrillTask,
  type SatGroup,
} from "./group";
import { random } from "./testing";

const KEYS = ["alpha", "beta", "gamma", "delta", "epsilon"];

/** A group that is in the drill, with all five words to learn. */
function inDrill(seed = 1): SatGroup {
  let group = startGroup(KEYS);
  for (let i = 0; i < KEYS.length; i++) group = checked(group, false);
  for (let i = 0; i < KEYS.length; i++) group = met(group, random(seed));
  return group;
}

describe("check and meet", () => {
  it("skips a word that is known, and teaches the others", () => {
    let group = startGroup(KEYS);
    expect(group.phase).toBe("check");
    group = checked(group, true);
    group = checked(group, false);
    group = checked(group, false);
    group = checked(group, true);
    group = checked(group, false);
    expect(group.known).toEqual(["alpha", "delta"]);
    expect(group.learn).toEqual(["beta", "gamma", "epsilon"]);
    expect(group.phase).toBe("meet");
    expect(currentKey(group)).toBe("beta");
  });

  it("shows a card for every word that is taught, and then starts the drill", () => {
    let group = startGroup(["a", "b"]);
    group = checked(checked(group, false), false);
    const seen: (string | null)[] = [];
    while (group.phase === "meet") {
      seen.push(currentKey(group));
      group = met(group, random(1));
    }
    expect(seen).toEqual(["a", "b"]);
    expect(group.phase).toBe("drill");
    expect(group.queue).toHaveLength(6);
  });

  it("is done at once when every word is known", () => {
    let group = startGroup(["a", "b"]);
    group = checked(checked(group, true), true);
    expect(group.phase).toBe("done");
    expect(currentKey(group)).toBeNull();
  });

  it("counts a check that was wrong as a mistake", () => {
    const group = noteCheck(noteCheck(startGroup(["a"]), "a", true), "b", false);
    expect(group.tries).toEqual({ a: 1, b: 1 });
    expect(group.wrong).toEqual({ a: 1 });
  });
});

describe("the drill", () => {
  it("has the three steps in order: choose, gap, recall, each with all words", () => {
    const { queue } = inDrill();
    expect(queue.map((task) => task.kind)).toEqual([
      ...Array(5).fill("choose"),
      ...Array(5).fill("gap"),
      ...Array(5).fill("recall"),
    ]);
    for (const kind of ["choose", "gap", "recall"]) {
      expect(queue.filter((task) => task.kind === kind).map((task) => task.key).sort()).toEqual([...KEYS].sort());
    }
  });

  it("mixes the words, and never gives two steps the same order", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const queue = drillQueue(KEYS, random(seed));
      const order = (from: number) => queue.slice(from, from + 5).map((task) => task.key);
      expect(order(0)).not.toEqual(order(5));
      expect(order(5)).not.toEqual(order(10));
      // A word that ends a step does not begin the next one.
      expect(order(5)[0]).not.toBe(order(0)[4]);
      expect(order(10)[0]).not.toBe(order(5)[4]);
    }
  });

  it("also works for the last words of a group", () => {
    for (const words of [["a"], ["a", "b"], ["a", "b", "c"]]) {
      for (let seed = 1; seed <= 50; seed++) {
        const queue = drillQueue(words, random(seed));
        expect(queue).toHaveLength(words.length * 3);
        if (words.length > 1) expect(queue.slice(0, words.length).map((t) => t.key)).not.toEqual(queue.slice(words.length, words.length * 2).map((t) => t.key));
      }
    }
  });

  it("goes on after a right answer", () => {
    let group = inDrill();
    const first = group.queue[0];
    group = answered(group, true, random(1));
    expect(group.queue).toHaveLength(14);
    expect(group.queue).not.toContainEqual(first);
    expect(group.tries[first.key]).toBe(1);
    expect(group.wrong[first.key]).toBeUndefined();
  });

  it("brings a wrong word back after 2 to 4 other words, in the same step", () => {
    const places = new Set<number>();
    for (let seed = 1; seed <= 100; seed++) {
      let group = inDrill(seed);
      const task = group.queue[0];
      group = answered(group, false, random(seed));
      const at = group.queue.findIndex((other) => other.key === task.key && other.kind === task.kind);
      places.add(at);
      expect(group.queue.filter((other) => other.key === task.key && other.kind === task.kind)).toHaveLength(1);
      // The step before it is all choose, so the word stays among them.
      expect(group.queue.slice(0, at).every((other) => other.kind === task.kind)).toBe(true);
      expect(group.wrong[task.key]).toBe(1);
    }
    // 2, 3 or 4 words come before it.
    expect([...places].sort()).toEqual([2, 3, 4]);
  });

  it("puts a wrong word after the last of its step when fewer than two are left", () => {
    let group = inDrill();
    // Answer the first three of "choose" right: two are left.
    for (let i = 0; i < 3; i++) group = answered(group, true, random(5));
    const task = group.queue[0];
    group = answered(group, false, random(5));
    expect(group.queue.slice(0, 2).map((t) => t.kind)).toEqual(["choose", "choose"]);
    expect(group.queue[1]).toEqual(task);
    expect(group.queue[2].kind).toBe("gap");
  });

  it("asks a word again and again until it is right, and then it is done", () => {
    let group = inDrill();
    const rng = random(3);
    let asked = 0;
    // The first word is wrong four times in a row.
    const first = group.queue[0].key;
    let wrongLeft = 4;
    while (group.phase === "drill") {
      const task = group.queue[0];
      const right = !(task.key === first && task.kind === "choose" && wrongLeft-- > 0);
      group = answered(group, right, rng);
      asked++;
    }
    expect(group.phase).toBe("done");
    expect(asked).toBe(15 + 4);
    expect(group.wrong[first]).toBe(4);
    expect(group.tries[first]).toBe(3 + 4);
    expect(group.queue).toEqual([]);
  });

  it("tells the step that is open", () => {
    let group = inDrill();
    expect(drillPlace(group)).toEqual({ kind: "choose", done: 0, of: 5 });
    group = answered(group, true, random(1));
    group = answered(group, false, random(1));
    expect(drillPlace(group)).toEqual({ kind: "choose", done: 1, of: 5 });
    for (let i = 0; i < 4; i++) group = answered(group, true, random(1));
    expect(drillPlace(group)).toEqual({ kind: "gap", done: 0, of: 5 });
  });

  it("can be saved, and goes on after a reload", () => {
    let group = inDrill();
    group = answered(group, false, random(2));
    const saved: SatGroup = JSON.parse(JSON.stringify(group));
    expect(saved).toEqual(group);
    expect(answered(saved, true, random(4))).toEqual(answered(group, true, random(4)));
  });
});

describe("coming back", () => {
  const same = (a: DrillTask) => a.kind === "choose";
  const rest: DrillTask[] = ["a", "b", "c", "d", "e", "f"].map((key) => ({ key, kind: "choose" }));

  it("uses the number of other words that the random number gives", () => {
    expect(comeBack(rest, { key: "x", kind: "choose" }, () => 0, same).findIndex((t) => t.key === "x")).toBe(2);
    expect(comeBack(rest, { key: "x", kind: "choose" }, () => 0.5, same).findIndex((t) => t.key === "x")).toBe(3);
    expect(comeBack(rest, { key: "x", kind: "choose" }, () => 0.99, same).findIndex((t) => t.key === "x")).toBe(4);
  });

  it("works with an empty list", () => {
    expect(comeBack([], { key: "x", kind: "choose" }, () => 0.5, same)).toEqual([{ key: "x", kind: "choose" }]);
  });
});

describe("the step on the screen", () => {
  it("tells where the learner is in every phase", () => {
    let group = startGroup(["a", "b", "c"]);
    expect(stepOf(group)).toEqual({ phase: "check", key: "a", progress: "1 / 3", fraction: 0, last: false });
    group = checked(checked(group, false), true);
    expect(stepOf(group)).toMatchObject({ phase: "check", key: "c", progress: "3 / 3" });
    group = checked(group, false);
    expect(stepOf(group)).toEqual({ phase: "meet", key: "a", progress: "1 / 2", fraction: 0, last: false });
    expect(stepOf(met(group, random(1)))).toMatchObject({ key: "c", last: true });
    group = met(met(group, random(1)), random(1));
    expect(stepOf(group)).toMatchObject({ phase: "drill", kind: "choose", progress: "1 / 2", fraction: 0 });
    group = answered(group, true, random(1));
    expect(stepOf(group)).toMatchObject({ progress: "2 / 2", fraction: 0.5 });
  });

  it("is null for a group that is done", () => {
    expect(stepOf(checked(startGroup(["a"]), true))).toBeNull();
  });
});
