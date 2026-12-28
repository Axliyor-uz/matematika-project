/** What to do today: reviews first, then new words. Pure functions. */
import { GROUP_SIZE } from "./group";
import { dueKeys, isStarted, startedToday, type SatPlan, type SatState } from "./progress";
import { addDays, type DayKey } from "./review";
import type { SatIndex } from "./words";

/** With more reviews than this, new words wait. */
export const REVIEW_LIMIT = 60;

/** The words of a plan, in the order in which they are taught. "All words" begins with the top 300. */
export function planKeys(index: SatIndex, plan: SatPlan): string[] {
  return plan === "top300" ? index.top : [...index.top, ...index.rest];
}

/** Words of the plan that were not started yet, in order. */
export function waitingKeys(sat: SatState, index: SatIndex): string[] {
  return planKeys(index, sat.plan).filter((key) => !isStarted(sat, key));
}

/** A word can be taught when the set that has it has Uzbek, IPA and a tip for every word. */
export function teachable(index: SatIndex, key: string): boolean {
  const home = index.home[key];
  return index.sets.find((set) => set.id === home)?.ready ?? false;
}

export interface TodayPlan {
  /** Reviews that wait. */
  reviews: number;
  /** New words that can be started today, also if the plan has fewer. */
  newWords: number;
  /** New words wait, because too many reviews wait. */
  paused: boolean;
  /** A group was left in the middle. */
  resume: boolean;
  /** Words of the plan that are not ready yet. They come with the next sets. */
  notReady: number;
}

export function todayOf(sat: SatState, index: SatIndex, today: DayKey): TodayPlan {
  const reviews = dueKeys(sat, today).length;
  const paused = reviews > REVIEW_LIMIT;
  const waiting = waitingKeys(sat, index);
  const ready = waiting.filter((key) => teachable(index, key));
  const left = Math.max(0, sat.perDay - startedToday(sat, today));
  return {
    reviews,
    paused,
    resume: sat.open !== null && sat.open.phase !== "done",
    newWords: paused ? 0 : Math.min(left, ready.length),
    notReady: waiting.length - ready.length,
  };
}

/** The words of the next group, or an empty list when today's limit is reached, or reviews wait. */
export function nextGroupKeys(sat: SatState, index: SatIndex, today: DayKey): string[] {
  const { newWords } = todayOf(sat, index, today);
  const ready = waitingKeys(sat, index).filter((key) => teachable(index, key));
  return ready.slice(0, Math.min(GROUP_SIZE, newWords));
}

/**
 * The day when the last new word of the plan is taught, if the learner starts the number of words a day
 * that they chose, every day. null when the plan has no words left.
 */
export function finishDay(sat: SatState, index: SatIndex, today: DayKey): { day: DayKey; days: number } | null {
  const left = waitingKeys(sat, index).length;
  if (left === 0) return null;
  const roomToday = Math.max(0, sat.perDay - startedToday(sat, today));
  // What does not fit today is taught on the next days, a full day each.
  const days = left <= roomToday ? 0 : Math.ceil((left - roomToday) / sat.perDay);
  return { day: addDays(today, days), days };
}
