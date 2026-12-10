import type { Locale } from "@/i18n/config";
import { bookDeep } from "@/components/lesson/places";
import { gradeTopics } from "@/content/topics";
import { context, int, mix, pick, shuffle, unique, type Ball, type Claim, type Ctx, type Delivery, type Lesson, type Level, type Pair, type Question, type Skill, type Written } from "./core";
import { numberRiddles, numbers } from "./skills/numbers";
import * as op from "./skills/operations";
import * as fr from "./skills/fractions";
import { g1GameIds, grade1Deck, grade1Games, hasGrade1Games, type G1Deck } from "./grade-1";

/** What each grade 5 topic practises, keyed by its URL slug. */
const grade5: Record<string, Skill> = {
  "recall-100000": numbers(100_000),
  "numbers-1-million": numbers(1_000_000),
  "numbers-10-million": numbers(10_000_000),
  "problem-natural-numbers": numberRiddles,

  "multiply-by-10-100-1000": op.multiplyBy10,
  "multiply-by-round-numbers": op.multiplyByRound,
  "divide-by-10-100-1000": op.divideBy10,
  "divide-by-round-numbers": op.divideByRound,
  "order-without-brackets": op.orderNoBrackets,
  "order-with-brackets": op.orderBrackets,
  "word-problems-operations": op.wordOperations,
  "problem-operations": op.missingNumber,

  "division-as-fraction": fr.divisionAsFraction,
  "fraction-to-decimal": fr.toDecimal,
  "recall-fractions": mix(fr.divisionAsFraction, fr.toDecimal),
  "mixed-numbers-add-subtract": fr.mixedAddSubtract,
  "recall-mixed-numbers": mix(fr.divisionAsFraction, fr.toDecimal, fr.mixedAddSubtract),
  "proper-fraction-times-natural": fr.properTimesNatural,
  "improper-fraction-times-natural": fr.improperTimesNatural,
  "proper-times-proper": fr.properTimesProper,
  "proper-times-improper": fr.properTimesImproper,
  "improper-times-improper": fr.improperTimesImproper,
  "mixed-number-times-natural": fr.mixedTimesNatural,
  "part-of-remainder": fr.partOfRemainder,
  "word-problems-fractions": fr.fractionStories,
  "problem-fractions": fr.fractionPuzzles,
};

const skills: Partial<Record<number, Record<string, Skill>>> = { 5: grade5 };

/** Games of grades 5 and up; grade 1 has its own picture games (./grade-1). */
const classicIds = ["blocks", "star", "show", "delivery", "memory", "balloons", "detective"] as const;
export const gameIds = [...classicIds, ...g1GameIds] as const;
export type GameId = (typeof gameIds)[number];
export const isGameId = (v: string): v is GameId => (gameIds as readonly string[]).includes(v);

export const hasGames = (grade: number, slug: string) => (grade === 1 ? hasGrade1Games(slug) : !!skills[grade]?.[slug]);

/** Questions in one round of the question games. */
const ROUNDS = 15;
const levelOf = (at: number) => (Math.floor(at / (ROUNDS / 3)) + 1) as Level;

/** Some topics play a game their own way; this is the name and text to show. */
export const gameName = (grade: number, slug: string, game: GameId) =>
  game === "memory" && skills[grade]?.[slug]?.written ? ("write" as const) : game;

/** The games a topic offers (blocks only where place value is studied). */
export const gamesFor = (grade: number, slug: string): GameId[] =>
  grade === 1
    ? grade1Games(slug)
    : classicIds.filter((id) => hasGames(grade, slug) && (id !== "blocks" || !!skills[grade]![slug].blocks));

/**
 * The topic's own skill plus the skills of every topic BEFORE it in the
 * textbook. Games never ask about something the class has not studied yet.
 */
function studied(grade: number, slug: string) {
  const order = (gradeTopics[grade] ?? []).flatMap((c) => c.lessons).map((l) => l.slug);
  const own = skills[grade]![slug];
  const earlier = order
    .slice(0, order.indexOf(slug))
    .map((s) => skills[grade]?.[s ?? ""])
    .filter((s): s is Skill => !!s);
  return { own, earlier };
}

/**
 * `count` items that get harder as the game goes on. It opens with a few easy
 * warm-up questions from earlier topics, then moves through this topic.
 */
function blend<T>(grade: number, slug: string, locale: Locale, count: number, make: (s: Skill, c: Ctx) => T, keys: (item: T) => (string | number)[]) {
  const { own, earlier } = studied(grade, slug);
  const warmUp = earlier.length ? 1 : 0;
  const levelAt = (at: number) => (at < warmUp ? 1 : (Math.min(3, 1 + Math.floor(((at - warmUp) * 3) / (count - warmUp))) as Level));
  return unique(count, (at) => make(at < warmUp ? pick(earlier) : own, context(locale, levelAt(at))), keys);
}

/** Fewer choices while a pupil is still learning: the right one plus `count - 1` others. */
function fewer(options: string[], answer: number, count: number) {
  const right = options[answer];
  const keep = new Set([right, ...shuffle(options.filter((o) => o !== right)).slice(0, count - 1)]);
  const left = options.filter((o) => keep.has(o));
  return { options: left, answer: left.indexOf(right) };
}

/** The "learn first" cards of a topic (none in grade 1: its games are pictures, learnt in the lesson). */
export function lessonFor(grade: number, slug: string, locale: Locale, game: GameId): Lesson[] {
  if (grade === 1) return [];
  return bookDeep(studied(grade, slug).own.learn(context(locale), game));
}

export type { Claim };

export type Deck =
  | { game: "star" | "show"; questions: Question[] }
  | { game: "delivery"; rounds: Delivery[] }
  | { game: "memory"; pairs: Pair[] }
  | { game: "write"; cards: Written[] }
  | { game: "blocks"; columns: number; tasks: number[] }
  | { game: "balloons"; waves: Ball[][] }
  | { game: "detective"; claims: Claim[] }
  | G1Deck;

/** A fresh, random set of rounds. Call from event handlers only. */
export function buildDeck(game: GameId, grade: number, slug: string, locale: Locale): Deck {
  const questions = (n: number) =>
    blend(
      grade, slug, locale, n,
      (s, c) => {
        const q = s.quiz(c);
        return { ...q, ...fewer(q.options, q.answer, 3) };
      },
      (q) => [`${q.show}|${q.ask}|${[...q.options].sort().join()}`],
    );
  const deck = ((): Deck => {
    switch (game) {
      case "blocks": {
        const { columns, task } = studied(grade, slug).own.blocks!;
        const levels: Level[] = [1, 1, 2, 2, 3];
        return { game, columns, tasks: unique(5, (at) => task(context(locale, levels[at])), (n) => [n]) };
      }
      case "star":
      case "show":
        return { game, questions: questions(ROUNDS) };
      case "delivery": {
        const sort = (s: Skill, c: Ctx): Delivery => {
          const r = s.sort(c);
          if (r.fixed) return r;
          const { options, answer } = fewer(r.bins, r.answer, c.by(2, 2, 3));
          return { ...r, bins: options, answer };
        };
        const key = (r: Delivery) => [`${r.crate}|${r.context}|${r.ask}|${[...r.bins].sort().join()}`];
        const { own } = studied(grade, slug);
        // A fixed row of trucks must not change between rounds, so no warm-up from other topics.
        const fixed = own.sort(context(locale)).fixed;
        return {
          game,
          rounds: fixed
            ? unique(ROUNDS, (at) => own.sort(context(locale, levelOf(at))), key)
            : blend(grade, slug, locale, ROUNDS, sort, key),
        };
      }
      case "memory": {
        const { written } = studied(grade, slug).own;
        if (written) {
          // 4-digit numbers first, then 5-digit, then up to 1 000 000.
          const levels: Level[] = [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3];
          return { game: "write", cards: unique(levels.length, (at) => written(context(locale, levels[at])), (w) => [w.value]) };
        }
        // Both sides must be unique across the board, or two cards would look right.
        return { game, pairs: blend(grade, slug, locale, 8, (s, c) => s.pair(c), (p) => [p[0], p[1]]) };
      }
      case "balloons": {
        const { own } = studied(grade, slug);
        const first = int(0, 5);
        return {
          game,
          waves: ([1, 1, 2, 2, 3] as const).map((level, wave) => {
            const c = context(locale, level, first + wave);
            return unique(wave < 2 ? 3 : 4, () => own.ball(c), (b) => [b.value, b.label]);
          }),
        };
      }
      case "detective": {
        const { own } = studied(grade, slug);
        if (own.claim) {
          const claim = own.claim;
          return { game, claims: unique(ROUNDS, (at) => claim(context(locale, levelOf(at))), (x) => [x.question.show]) };
        }
        return {
          game,
          claims: questions(ROUNDS).map((question) => {
            const truth = Math.random() < 0.5;
            const wrong = question.options.filter((_, i) => i !== question.answer);
            return { question, truth, claim: truth || !wrong.length ? question.options[question.answer] : pick(wrong) };
          }),
        };
      }
      default:
        return grade1Deck(game, slug, locale);
    }
  })();
  return bookDeep(deck);
}
