import { isCorrect } from "./engine";
import { satDomains, satQuestion } from "./questions";
import type { SatAttempt, SatDifficulty, SatDomain, SatQuestion } from "./types";

/*
 * What the saved sittings say about a student: their level on the 200–800
 * scale, and a diagnosis of strengths and gaps by domain, skill and
 * difficulty. Pure functions over the attempts stack (newest first).
 */

/* ── Level ───────────────────────────────────────────────────────────────── */

export type LevelKey = "foundation" | "developing" | "proficient" | "advanced" | "expert";

export const LEVELS: readonly { key: LevelKey; min: number; max: number }[] = [
  { key: "foundation", min: 200, max: 390 },
  { key: "developing", min: 400, max: 490 },
  { key: "proficient", min: 500, max: 590 },
  { key: "advanced", min: 600, max: 690 },
  { key: "expert", min: 700, max: 800 },
];

const ten = (n: number) => Math.round(n / 10) * 10;

/** The single number of a sitting: the middle of its score band. */
export const midScore = (a: Pick<SatAttempt, "band">) => ten((a.band.lower + a.band.upper) / 2);

export const levelOf = (score: number) =>
  LEVELS.find((l) => score <= l.max) ?? LEVELS[LEVELS.length - 1];

/**
 * The current estimate: the three newest sittings, the newest counting most
 * (3 : 2 : 1), so one lucky or bad day does not swing the level.
 */
export function currentScore(newestFirst: readonly SatAttempt[]): number | null {
  const recent = newestFirst.slice(0, 3);
  if (!recent.length) return null;
  const weights = [3, 2, 1];
  const sum = recent.reduce((s, a, i) => s + midScore(a) * weights[i], 0);
  return ten(sum / weights.slice(0, recent.length).reduce((s, w) => s + w, 0));
}

export function levelSummary(newestFirst: readonly SatAttempt[]) {
  const score = currentScore(newestFirst);
  if (score === null) return null;
  const level = levelOf(score);
  const index = LEVELS.indexOf(level);
  const next = LEVELS[index + 1] ?? null;
  const scores = newestFirst.map(midScore);
  return {
    score,
    level,
    index,
    next,
    /** Points to the next level, or null at the top. */
    toNext: next ? Math.max(10, next.min - score) : null,
    /** 0–1 through the current level. */
    within: Math.min(1, (score - level.min) / (level.max + 10 - level.min)),
    latest: scores[0],
    best: Math.max(...scores),
    average: ten(scores.reduce((s, v) => s + v, 0) / scores.length),
    /** Newest minus oldest; null with one sitting. */
    change: scores.length > 1 ? scores[0] - scores[scores.length - 1] : null,
    harder: newestFirst.filter((a) => a.route === "harder").length,
    sittings: newestFirst.length,
  };
}

/* ── Diagnosis ──────────────────────────────────────────────────────────── */

export type Mastery = "strong" | "okay" | "weak" | "unknown";

/** Fewer than 3 answers is too little to judge. */
export function mastery(correct: number, total: number): Mastery {
  if (total < 3) return "unknown";
  const pct = correct / total;
  return pct >= 0.8 ? "strong" : pct >= 0.6 ? "okay" : "weak";
}

export type Tally = { correct: number; wrong: number; blank: number; total: number; seconds: number };
const empty = (): Tally => ({ correct: 0, wrong: 0, blank: 0, total: 0, seconds: 0 });
export const pct = (t: Pick<Tally, "correct" | "total">) => (t.total ? Math.round((t.correct / t.total) * 100) : 0);

type Outcome = { q: SatQuestion; ok: boolean; blank: boolean; given: string; seconds: number; at: number };

function outcomes(list: readonly SatAttempt[]): Outcome[] {
  return list.flatMap((a) =>
    [...a.module1, ...a.module2].flatMap((id) => {
      const q = satQuestion(id);
      if (!q) return [];
      const given = a.answers[id] ?? "";
      return [{ q, ok: isCorrect(q, given), blank: !given.trim(), given, seconds: a.seconds[id] ?? 0, at: a.finishedAt }];
    }),
  );
}

const add = (t: Tally, o: Outcome) => {
  t.total++;
  t.seconds += o.seconds;
  if (o.ok) t.correct++;
  else if (o.blank) t.blank++;
  else t.wrong++;
};

export function diagnose(newestFirst: readonly SatAttempt[]) {
  const all = outcomes(newestFirst);
  const overall = empty();
  const domains = Object.fromEntries(satDomains.map((d) => [d, empty()])) as Record<SatDomain, Tally>;
  const levels: Record<SatDifficulty, Tally> = { easy: empty(), medium: empty(), hard: empty() };
  const skills = new Map<string, Tally & { domain: SatDomain; skill: string }>();
  const correctSecs: number[] = [];
  const wrongSecs: number[] = [];

  for (const o of all) {
    add(overall, o);
    add(domains[o.q.domain], o);
    add(levels[o.q.difficulty], o);
    const key = `${o.q.domain}:${o.q.skill}`;
    if (!skills.has(key)) skills.set(key, { ...empty(), domain: o.q.domain, skill: o.q.skill });
    add(skills.get(key)!, o);
    if (o.ok) correctSecs.push(o.seconds);
    else if (!o.blank) wrongSecs.push(o.seconds);
  }

  const byWeakness = <T extends Tally>(a: T, b: T) => pct(a) - pct(b) || b.total - a.total;

  const domainList = satDomains
    .map((d) => ({ domain: d, ...domains[d], mastery: mastery(domains[d].correct, domains[d].total) }))
    .filter((d) => d.total > 0);

  const skillList = [...skills.values()]
    .map((s) => ({ ...s, mastery: mastery(s.correct, s.total) }))
    // Judged skills first (weakest on top); those with too few answers go last.
    .sort((a, b) => Number(a.mastery === "unknown") - Number(b.mastery === "unknown") || byWeakness(a, b));

  /** The hardest level answered right at least 60% of the time, with at least 2 answers. */
  const ceiling =
    (["hard", "medium", "easy"] as SatDifficulty[]).find((lv) => levels[lv].total >= 2 && pct(levels[lv]) >= 60) ?? null;

  /** Each question's latest outcome; the ones still wrong are the ones to redo. */
  const latest = new Map<string, Outcome>();
  for (const o of all) if (!latest.has(o.q.id)) latest.set(o.q.id, o);
  const mistakes = [...latest.values()].filter((o) => !o.ok);

  const mean = (xs: number[]) => (xs.length ? xs.reduce((s, v) => s + v, 0) / xs.length : 0);
  const avgCorrect = mean(correctSecs);
  const avgWrong = mean(wrongSecs);

  /** One pattern in how the points were lost, if a clear one shows. */
  let pattern: "blanks" | "rushing" | "stuck" | null = null;
  if (overall.blank > 0 && overall.blank >= overall.wrong) pattern = "blanks";
  else if (wrongSecs.length >= 3 && avgCorrect > 0 && avgWrong < avgCorrect * 0.6) pattern = "rushing";
  else if (wrongSecs.length >= 3 && avgCorrect > 0 && avgWrong > avgCorrect * 1.8) pattern = "stuck";

  const focus = [...domainList].sort(byWeakness).filter((d) => pct(d) < 80).slice(0, 2).map((d) => d.domain);

  return {
    overall,
    domains: domainList,
    levels,
    skills: skillList,
    ceiling,
    mistakes,
    pattern,
    focus,
    avgSeconds: { correct: Math.round(avgCorrect), wrong: Math.round(avgWrong) },
  };
}

export type Diagnosis = ReturnType<typeof diagnose>;
