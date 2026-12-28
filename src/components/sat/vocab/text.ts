import type { SatWordState } from "@/content/sat/vocab/progress";
import { dayDate, daysBetween, type DayKey } from "@/content/sat/vocab/review";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";

export type VocabLabels = Dictionary["teacher"]["sat"]["vocab"];

/** fill("{n} / {total}", { n: 3, total: 25 }) gives "3 / 25". A value is put in as it is, also when it has a "$". */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (all, name: string) => (name in values ? String(values[name]) : all));

/** "today", "tomorrow", "in 3 days". Days in the past are due today. */
export function whenDue(L: VocabLabels, day: DayKey, today: DayKey): string {
  const days = daysBetween(today, day);
  if (days <= 0) return L.when.today;
  return days === 1 ? L.when.tomorrow : fill(L.when.later, { n: days });
}

const UZ_MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];

/**
 * "26-yanvar", and "2027-yil 26-yanvar" when it is not this year. Chrome has no Uzbek names of the months and
 * writes "M01", so they are written out here.
 */
export function longDay(locale: Locale, day: DayKey, today: DayKey): string {
  const date = dayDate(day);
  const otherYear = day.slice(0, 4) !== today.slice(0, 4);
  if (locale === "uz") return `${otherYear ? `${date.getFullYear()}-yil ` : ""}${date.getDate()}-${UZ_MONTHS[date.getMonth()]}`;
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: otherYear ? "numeric" : undefined }).format(date);
}

/** What the learner knows about a word, in a few words. */
export function statusOf(L: VocabLabels, word: SatWordState, today: DayKey): string {
  if (word.card.due === null) return L.status.learned;
  return fill(word.known ? L.status.known : L.status.review, { when: whenDue(L, word.card.due, today) });
}
