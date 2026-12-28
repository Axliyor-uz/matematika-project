/** Calendar days and spaced repetition for the SAT words. Pure functions, no React and no browser APIs. */

/** A local calendar day: "2026-12-28". */
export type DayKey = string;

/** Days are local, so "tomorrow" always starts at midnight. */
export function dayKey(date: Date = new Date()): DayKey {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Noon, so clock changes in spring and autumn cannot move the day. */
export function dayDate(day: DayKey): Date {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date, 12);
}

export function addDays(day: DayKey, count: number): DayKey {
  const date = dayDate(day);
  date.setDate(date.getDate() + count);
  return dayKey(date);
}

export function daysBetween(from: DayKey, to: DayKey): number {
  return Math.round((dayDate(to).getTime() - dayDate(from).getTime()) / 86_400_000);
}

/** Days to wait before each review. */
export const INTERVALS = [1, 3, 7, 14, 30] as const;

export interface ReviewCard {
  /** The key of the word. */
  key: string;
  /** Which interval the card is waiting for: 0 to 4. */
  step: number;
  /** The day it comes back, or null when all reviews are done. */
  due: DayKey | null;
}

/** A card for a word that starts in review: after 1 day, or after a later interval for a word that is known already. */
export function newCard(key: string, today: DayKey, step = 0): ReviewCard {
  return { key, step, due: addDays(today, INTERVALS[step]) };
}

/** After a review: wait longer when it was right, start again when it was not. */
export function reviewCard(card: ReviewCard, passed: boolean, today: DayKey): ReviewCard {
  if (!passed) return newCard(card.key, today);
  const step = card.step + 1;
  if (step >= INTERVALS.length) return { ...card, due: null };
  return { ...card, step, due: addDays(today, INTERVALS[step]) };
}

/** Cards to review today, the ones that waited longest first. */
export function dueCards(cards: readonly ReviewCard[], today: DayKey): ReviewCard[] {
  return cards
    .filter((card) => card.due !== null && card.due <= today)
    .sort((a, b) => (a.due! < b.due! ? -1 : a.due! > b.due! ? 1 : 0));
}

/** The next day after today with reviews, and how many there are. null when nothing is planned. */
export function nextReviews(cards: readonly ReviewCard[], today: DayKey): { day: DayKey; count: number } | null {
  const later = cards.flatMap((card) => (card.due !== null && card.due > today ? [card.due] : [])).sort();
  return later.length === 0 ? null : { day: later[0], count: later.filter((day) => day === later[0]).length };
}
