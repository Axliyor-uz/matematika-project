/**
 * One group of new words, step by step. Pure functions: every change gives a new group, and a group is
 * only numbers and word keys, so it can be saved and go on later.
 *
 *   check  Do you know it? If yes, type the word from its meaning. A word that is right is known, and it is skipped.
 *   meet   A card for every other word.
 *   drill  Choose, fill the gap, recall. Every step has all words, each step in another order.
 *          A word that was wrong comes back after 2 to 4 other words, until it is right without help.
 */
import { shuffled } from "./options";

export const GROUP_SIZE = 5;

export type DrillKind = "choose" | "gap" | "recall";
export const DRILL_KINDS: readonly DrillKind[] = ["choose", "gap", "recall"];

export interface DrillTask {
  key: string;
  kind: DrillKind;
}

export type GroupPhase = "check" | "meet" | "drill" | "done";

export interface SatGroup {
  /** Every word of the group, in the order of the check. */
  keys: string[];
  phase: GroupPhase;
  /** The place in `keys` while checking, and in `learn` while meeting. */
  at: number;
  /** Words that were right at the check. They are not taught. */
  known: string[];
  /** Words that are taught. */
  learn: string[];
  /** The steps that are left in the drill. The first one is now. */
  queue: DrillTask[];
  /** How many times each word was asked, and how many answers were wrong or had help. */
  tries: Record<string, number>;
  wrong: Record<string, number>;
}

export function startGroup(keys: readonly string[]): SatGroup {
  return { keys: [...keys], phase: "check", at: 0, known: [], learn: [], queue: [], tries: {}, wrong: {} };
}

/** The word that the learner works on now, or null when the group is finished. */
export function currentKey(group: SatGroup): string | null {
  switch (group.phase) {
    case "check":
      return group.keys[group.at] ?? null;
    case "meet":
      return group.learn[group.at] ?? null;
    case "drill":
      return group.queue[0]?.key ?? null;
    case "done":
      return null;
  }
}

const count = (counts: Record<string, number>, key: string, by = 1) => ({ ...counts, [key]: (counts[key] ?? 0) + by });

/** The answer of the check: `knew` is true when the word was typed right. A word that is not known is taught. */
export function checked(group: SatGroup, knew: boolean): SatGroup {
  const key = group.keys[group.at];
  if (group.phase !== "check" || key === undefined) return group;
  const next: SatGroup = {
    ...group,
    at: group.at + 1,
    known: knew ? [...group.known, key] : group.known,
    learn: knew ? group.learn : [...group.learn, key],
  };
  if (next.at < next.keys.length) return next;
  return next.learn.length === 0 ? { ...next, phase: "done", at: 0 } : { ...next, phase: "meet", at: 0 };
}

/** The learner has seen the card of a word. After the last card the drill starts. */
export function met(group: SatGroup, random: () => number): SatGroup {
  if (group.phase !== "meet") return group;
  const at = group.at + 1;
  if (at < group.learn.length) return { ...group, at };
  return { ...group, phase: "drill", at: 0, queue: drillQueue(group.learn, random) };
}

/**
 * Every step has all words, and no step has the same order as the one before. The first word of a step
 * is also not the last word of the step before, so a word is never asked twice in a row.
 */
export function drillQueue(words: readonly string[], random: () => number): DrillTask[] {
  const queue: DrillTask[] = [];
  let before: string[] = [];
  for (const kind of DRILL_KINDS) {
    const orders = Array.from({ length: 40 }, () => shuffled(words, random));
    const other = (list: string[]) => !list.every((key, i) => key === before[i]);
    // Two words have only two orders, and then the first word of a step can be the last one of the step before.
    const order =
      before.length === 0 || words.length < 2
        ? orders[0]
        : (orders.find((list) => other(list) && list[0] !== before.at(-1)) ?? orders.find(other) ?? orders[0]);
    queue.push(...order.map((key) => ({ key, kind })));
    before = order;
  }
  return queue;
}

/**
 * Puts a task back into the list after 2 to 4 others of its own kind. With fewer left, it comes after the
 * last one: a step is finished only when all of its words are right.
 */
export function comeBack<T>(rest: readonly T[], task: T, random: () => number, sameStep: (other: T) => boolean): T[] {
  let room = 0;
  while (room < rest.length && sameStep(rest[room])) room++;
  const place = Math.min(room, 2 + Math.floor(random() * 3));
  return [...rest.slice(0, place), task, ...rest.slice(place)];
}

/** The answer to the first task of the drill. Wrong, or right with a hint, is `right: false`. */
export function answered(group: SatGroup, right: boolean, random: () => number): SatGroup {
  const task = group.queue[0];
  if (group.phase !== "drill" || !task) return group;
  const rest = group.queue.slice(1);
  const queue = right ? rest : comeBack(rest, task, random, (other) => other.kind === task.kind);
  return {
    ...group,
    queue,
    phase: queue.length === 0 ? "done" : "drill",
    tries: count(group.tries, task.key),
    wrong: right ? group.wrong : count(group.wrong, task.key),
  };
}

/** The check counts as a try of the word, and as a mistake when the learner said "yes" but typed it wrong. */
export function noteCheck(group: SatGroup, key: string, mistake: boolean): SatGroup {
  return {
    ...group,
    tries: count(group.tries, key),
    wrong: mistake ? count(group.wrong, key) : group.wrong,
  };
}

/** For "Choose 2 of 5": the position in the step that is open now. */
export function drillPlace(group: SatGroup): { kind: DrillKind; done: number; of: number } | null {
  const task = group.queue[0];
  if (group.phase !== "drill" || !task) return null;
  const words = group.learn.length;
  const left = group.queue.filter((other) => other.kind === task.kind).length;
  // A word that comes back is left twice, so the number can only go down to 0.
  return { kind: task.kind, done: Math.max(0, words - left), of: words };
}

/** What the screen shows now, and how far the learner is in this step. */
export interface GroupStep {
  phase: "check" | "meet" | "drill";
  key: string;
  /** In the drill: which step. */
  kind?: DrillKind;
  /** "3 / 5" */
  progress: string;
  /** How far the step is, from 0 to 1. */
  fraction: number;
  /** The last card of "meet": the next button starts the practice. */
  last: boolean;
}

/** null when the group is finished. */
export function stepOf(group: SatGroup): GroupStep | null {
  const key = currentKey(group);
  if (key === null) return null;
  switch (group.phase) {
    case "check":
      return { phase: "check", key, progress: `${group.at + 1} / ${group.keys.length}`, fraction: group.at / group.keys.length, last: false };
    case "meet":
      return {
        phase: "meet",
        key,
        progress: `${group.at + 1} / ${group.learn.length}`,
        fraction: group.at / group.learn.length,
        last: group.at + 1 === group.learn.length,
      };
    case "drill": {
      const place = drillPlace(group)!;
      return { phase: "drill", key, kind: place.kind, progress: `${place.done + 1} / ${place.of}`, fraction: place.done / place.of, last: false };
    }
    default:
      return null;
  }
}
