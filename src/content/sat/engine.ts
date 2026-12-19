import { satQuestions, satQuestionsFor } from "./questions";
import type { SatDifficulty, SatDomain, SatQuestion, SatRoute, SatTest } from "./types";

/* ── Grading ─────────────────────────────────────────────────────────────── */

/** "3/4" → 0.75, "-1" → -1, "2.50" → 2.5; anything else → null. */
export function parseNumber(value: string): number | null {
  const s = value.trim().replace(/\s+/g, "").replace(/,/g, "");
  if (!s) return null;
  const frac = /^([+-]?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(s);
  if (frac) {
    const den = Number(frac[2]);
    return den === 0 ? null : Number(frac[1]) / den;
  }
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : null;
}

/**
 * Multiple choice: the letter must match. Typed answers: any equivalent number
 * counts ("84/5", "16.8"), and so does a decimal cut short the way the SAT
 * allows: at least 4 characters, within the last digit (e.g. 3.333 for 10/3).
 */
export function isCorrect(q: SatQuestion, given: string | undefined): boolean {
  const value = (given ?? "").trim();
  if (!value) return false;
  if (q.choices) return value === q.answer;

  const got = parseNumber(value);
  if (got === null) return false;
  return [q.answer, ...(q.accepted ?? [])].some((form) => {
    const want = parseNumber(form);
    if (want === null) return false;
    if (Math.abs(got - want) < 1e-9) return true;
    const decimals = value.split(".")[1]?.length ?? 0;
    return value.length >= 4 && decimals > 0 && Math.abs(got - want) < 10 ** -decimals;
  });
}

/** What the student may type in a typed-answer box: up to 5 characters, 6 with a minus sign. */
export function cleanTyped(value: string): string {
  const s = value.replace(/[^0-9./-]/g, "").replace(/(?!^)-/g, "");
  return s.slice(0, s.startsWith("-") ? 6 : 5);
}

/* ── Scoring ─────────────────────────────────────────────────────────────── */

/*
 * An ESTIMATE on the 200–800 scale, never an official score. The curve is the
 * raw-score conversion published with a released digital SAT practice test
 * (54 questions). A test here can be any length, so the fraction correct is
 * mapped onto that curve rather than the raw count. A student routed to the
 * easier module 2 cannot reach the top of the scale, as on the real test.
 */
const CURVE: ReadonlyArray<readonly [number, number]> = [
  [200, 200], [210, 220], [210, 220], [210, 230], [220, 240], [230, 250], [240, 270], [250, 290],
  [260, 320], [270, 330], [290, 350], [310, 350], [330, 370], [340, 380], [350, 390], [350, 390],
  [360, 400], [370, 410], [370, 410], [380, 420], [390, 430], [390, 430], [400, 440], [410, 450],
  [410, 450], [420, 460], [430, 470], [440, 480], [450, 490], [460, 500], [470, 510], [480, 520],
  [490, 530], [490, 550], [500, 560], [510, 570], [530, 590], [540, 600], [550, 610], [560, 620],
  [570, 630], [590, 650], [600, 660], [610, 670], [620, 680], [640, 700], [650, 710], [660, 720],
  [680, 740], [700, 760], [710, 770], [730, 780], [750, 800], [770, 800], [790, 800],
];
const EASIER_CEILING = 590;
const ten = (n: number) => Math.round(n / 10) * 10;

export function scoreBand(route: SatRoute, correct: number, total: number) {
  if (total <= 0) return { lower: 200, upper: 200 };
  const pos = Math.min(1, Math.max(0, correct / total)) * (CURVE.length - 1);
  const i = Math.floor(pos);
  const j = Math.min(CURVE.length - 1, i + 1);
  const t = pos - i;
  const ceiling = route === "harder" ? 800 : EASIER_CEILING;
  const clamp = (n: number) => Math.min(ceiling, Math.max(200, ten(n)));
  return {
    lower: clamp(CURVE[i][0] + (CURVE[j][0] - CURVE[i][0]) * t),
    upper: clamp(CURVE[i][1] + (CURVE[j][1] - CURVE[i][1]) * t),
  };
}

export const formatBand = ({ lower, upper }: { lower: number; upper: number }) =>
  lower === upper ? `${lower}` : `${lower}–${upper}`;

/* ── Assembling a test ───────────────────────────────────────────────────── */

/** Seeded random numbers, so a sample test is the same for everyone. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const levels: SatDifficulty[] = ["easy", "medium", "hard"];

/** Share of each difficulty in a module. Module 1 is mixed; module 2 leans one way. */
const MIX: Record<"module1" | SatRoute, Record<SatDifficulty, number>> = {
  module1: { easy: 0.34, medium: 0.33, hard: 0.33 },
  easier: { easy: 0.6, medium: 0.4, hard: 0 },
  harder: { easy: 0, medium: 0.4, hard: 0.6 },
};
/** Where to borrow from when a difficulty runs out. */
const FALLBACK: Record<SatDifficulty, SatDifficulty[]> = {
  easy: ["medium", "hard"],
  medium: ["easy", "hard"],
  hard: ["medium", "easy"],
};

/** The largest module that the chosen domains can fill three times without repeats. */
export const maxPerModule = (domains: readonly SatDomain[]) =>
  Math.floor(satQuestions.filter((q) => domains.includes(q.domain)).length / 3);

export const routingThreshold = (n: number) => Math.max(1, Math.round(n * 0.6));

/** About 1.6 minutes a question, the digital SAT's own pace. */
export const suggestedMinutes = (n: number) => Math.max(3, Math.round(n * 1.6));

/**
 * Builds the three modules from the bank: questions never repeat across
 * modules, domains take turns so each module covers all of them, and each
 * module runs from easier to harder questions.
 */
export function assemble(domains: readonly SatDomain[], perModule: number, seed: number) {
  const rand = rng(seed);
  const n = Math.max(1, Math.min(perModule, maxPerModule(domains)));

  // Per difficulty, questions interleaved by domain: alg, adv, dat, geo, alg, …
  const buckets = Object.fromEntries(
    levels.map((level) => {
      const lanes = domains.map((d) =>
        shuffle(satQuestions.filter((q) => q.domain === d && q.difficulty === level), rand),
      );
      const order = shuffle(lanes.map((_, i) => i), rand);
      const queue: SatQuestion[] = [];
      for (let k = 0; queue.length < lanes.reduce((s, l) => s + l.length, 0); k++) {
        for (const i of order) if (lanes[i][k]) queue.push(lanes[i][k]);
      }
      return [level, queue];
    }),
  ) as Record<SatDifficulty, SatQuestion[]>;

  const take = (level: SatDifficulty) => {
    for (const l of [level, ...FALLBACK[level]]) if (buckets[l].length) return buckets[l].shift();
  };

  const build = (mix: Record<SatDifficulty, number>) => {
    const want = { easy: Math.round(n * mix.easy), hard: Math.round(n * mix.hard), medium: 0 };
    want.medium = Math.max(0, n - want.easy - want.hard);
    const picked: SatQuestion[] = [];
    for (const level of levels) {
      for (let k = 0; k < want[level]; k++) {
        const q = take(level);
        if (q) picked.push(q);
      }
    }
    return picked
      .sort((a, b) => levels.indexOf(a.difficulty) - levels.indexOf(b.difficulty))
      .map((q) => q.id);
  };

  // The extreme modules choose first, so each gets the questions it most needs.
  const harder = build(MIX.harder);
  const easier = build(MIX.easier);
  const module1 = build(MIX.module1);
  return { module1, easier, harder, threshold: routingThreshold(module1.length) };
}

/* ── Sample tests ────────────────────────────────────────────────────────── */

function sample(
  id: string,
  title: SatTest["title"],
  domains: SatDomain[],
  perModule: number,
  seed: number,
): SatTest {
  return {
    id,
    title,
    kind: "sample",
    domains,
    minutes: suggestedMinutes(perModule),
    ...assemble(domains, perModule, seed),
  };
}

const all: SatDomain[] = ["algebra", "advanced", "data", "geometry"];

export const sampleTests: readonly SatTest[] = [
  sample("diagnostic", { uz: "Diagnostik test", ru: "Диагностический тест", en: "Diagnostic test" }, all, 12, 2026),
  sample("express", { uz: "Tezkor sinov", ru: "Экспресс-тест", en: "Quick check" }, all, 6, 7),
  sample(
    "algebra-focus",
    { uz: "Algebra va funksiyalar", ru: "Алгебра и функции", en: "Algebra and functions" },
    ["algebra", "advanced"],
    8,
    42,
  ),
];

/** Every question a test can show, in module order (module 1, then both module 2s). */
export const testQuestions = (test: SatTest) => ({
  module1: satQuestionsFor(test.module1),
  easier: satQuestionsFor(test.easier),
  harder: satQuestionsFor(test.harder),
});
