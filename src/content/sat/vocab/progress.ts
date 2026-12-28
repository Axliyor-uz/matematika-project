/**
 * What this browser remembers about the SAT words: the plan, every word that was started, and the group
 * that is open. Pure functions. The review steps (1, 3, 7, 14, 30 days) come from review.ts.
 */
import type { SatGroup } from "./group";
import { dueCards, newCard, reviewCard, type DayKey, type ReviewCard } from "./review";

export const PER_DAY = [5, 10, 15, 25] as const;
export type PerDay = (typeof PER_DAY)[number];

export const PLANS = ["top300", "all"] as const;
export type SatPlan = (typeof PLANS)[number];

/** The four ways to ask a word again. The next one is never the same as the last one. */
export const KINDS = ["meaning", "gap", "uzbek", "sound"] as const;
export type SatKind = (typeof KINDS)[number];

export interface SatWordState {
  card: ReviewCard;
  /** All answers of this word, and the ones that were wrong or had help. */
  tries: number;
  wrong: number;
  /** The last way in which it was asked. */
  last: SatKind | null;
  /** It was right at the check, before it was taught. */
  known: boolean;
}

export interface SatState {
  plan: SatPlan;
  perDay: PerDay;
  /** Words that were started, by key. */
  words: Record<string, SatWordState>;
  /** How many new words were started on a day, for the limit of the day. */
  started: { day: DayKey; count: number } | null;
  /** The group that was left in the middle. */
  open: SatGroup | null;
}

export const EMPTY_SAT: SatState = { plan: "top300", perDay: 10, words: {}, started: null, open: null };

/** After a way of asking: the next one. After "recall" in the drill ("uzbek"), it is "sound". */
export function nextKind(last: SatKind | null): SatKind {
  return last === null ? KINDS[0] : KINDS[(KINDS.indexOf(last) + 1) % KINDS.length];
}

export function setPlan(sat: SatState, plan: SatPlan): SatState {
  return { ...sat, plan };
}

export function setPerDay(sat: SatState, perDay: PerDay): SatState {
  return { ...sat, perDay };
}

export function startedToday(sat: SatState, today: DayKey): number {
  return sat.started?.day === today ? sat.started.count : 0;
}

/** The learner starts a group. Its words count for today, also when the group is left in the middle. */
export function openGroup(sat: SatState, group: SatGroup, today: DayKey): SatState {
  return { ...sat, open: group, started: { day: today, count: startedToday(sat, today) + group.keys.length } };
}

export function saveGroup(sat: SatState, group: SatGroup): SatState {
  return { ...sat, open: group };
}

/**
 * A group that is done: its words go into review. A word that was known starts after 7 days, the others after 1.
 * The group stays in `open` until `closeGroup`, so the screen can still show the last answer.
 */
export function finishGroup(sat: SatState, group: SatGroup, today: DayKey): SatState {
  const words = { ...sat.words };
  const add = (key: string, known: boolean) => {
    words[key] = {
      card: newCard(key, today, known ? 2 : 0),
      tries: group.tries[key] ?? 0,
      wrong: group.wrong[key] ?? 0,
      // The last step of the drill is "recall": Uzbek to English.
      last: known ? "meaning" : "uzbek",
      known,
    };
  };
  for (const key of group.known) add(key, true);
  for (const key of group.learn) add(key, false);
  return { ...sat, words, open: group };
}

/** The learner went on from a finished group. */
export function closeGroup(sat: SatState): SatState {
  return sat.open?.phase === "done" ? { ...sat, open: null } : sat;
}

/** After an answer in review: a right answer moves the word on, a wrong one starts it again. */
export function answerReview(
  sat: SatState,
  key: string,
  { right, kind, today }: { right: boolean; kind: SatKind; today: DayKey },
): SatState {
  const word = sat.words[key];
  if (!word) return sat;
  return {
    ...sat,
    words: {
      ...sat.words,
      [key]: {
        ...word,
        card: reviewCard(word.card, right, today),
        tries: word.tries + 1,
        wrong: word.wrong + (right ? 0 : 1),
        last: kind,
      },
    },
  };
}

/**
 * A word in review that was wrong in a quiz: its reviews start again. A word that waits for today already stays
 * there, and a word that was never taught does not come into review by this.
 */
export function forgotten(sat: SatState, key: string, today: DayKey): SatState {
  const word = sat.words[key];
  if (!word || (word.card.due !== null && word.card.due <= today)) return sat;
  return { ...sat, words: { ...sat.words, [key]: { ...word, card: newCard(key, today) } } };
}

/** Words that wait for a review today. The ones that waited longest come first. */
export function dueKeys(sat: SatState, today: DayKey): string[] {
  return dueCards(
    Object.values(sat.words).map((word) => word.card),
    today,
  ).map((card) => card.key);
}

/** Keys that are in a group now or in review. Everything else is new. */
export function isStarted(sat: SatState, key: string): boolean {
  return Object.hasOwn(sat.words, key) || (sat.open?.keys.includes(key) ?? false);
}
