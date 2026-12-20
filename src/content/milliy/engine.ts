import type { Locale } from "@/i18n/config";
import raw from "./milliy-math.json";
import type {
  MilliyBank,
  MilliyGrade,
  MilliyPaper,
  MilliyQuestion,
  MilliySection,
  MilliySlot,
  MilliyTopic,
} from "./types";

/** The whole bank: grades, topics, questions and papers, from milliy-math.json. */
export const bank = raw as unknown as MilliyBank;

export const SECTIONS: MilliySection[] = ["Y-1", "Y-2", "O"];
export const TOPICS: MilliyTopic[] = bank.topics.map((t) => t.key);

const byId = new Map(bank.questions.map((q) => [q.id, q]));
export const milliyQuestion = (id: string) => byId.get(id);
export const milliyPaper = (id: string) => bank.papers.find((p) => p.id === id);

export const topicName = (key: MilliyTopic, lang: Locale) =>
  bank.topics.find((t) => t.key === key)?.name[lang] ?? key;
export const sectionName = (key: MilliySection, lang: Locale) =>
  bank.sections.find((s) => s.key === key)?.name[lang] ?? key;

/* ── Slots ───────────────────────────────────────────────────────────────── */

/** The numbered answers of a set of questions, in order. A Y-2 block is one slot per item. */
export function slotsOf(questions: MilliyQuestion[]): MilliySlot[] {
  const slots: MilliySlot[] = [];
  for (const question of questions) {
    const base = { question, section: question.section, topic: question.topic };
    if (question.type === "match") {
      question.items.forEach((it, item) =>
        slots.push({ ...base, key: `${question.id}.${item}`, number: slots.length + 1, item, ball: it.ball }),
      );
    } else {
      slots.push({ ...base, key: question.id, number: slots.length + 1, item: -1, ball: question.ball });
    }
  }
  return slots;
}

export function paperQuestions(paper: MilliyPaper): MilliyQuestion[] {
  return paper.questions.flatMap((id) => {
    const q = byId.get(id);
    return q ? [q] : [];
  });
}

export const paperSlots = (paper: MilliyPaper) => slotsOf(paperQuestions(paper));

/** Every slot of the bank, numbered as on the full paper. */
export const allSlots = slotsOf(bank.questions);

const round1 = (n: number) => Math.round(n * 10) / 10;
export const sumBalls = (slots: MilliySlot[]) => round1(slots.reduce((s, x) => s + x.ball, 0));

/* ── Grading ─────────────────────────────────────────────────────────────── */

/** "2/15" → 0.1333…, "-1,5" → -1.5, "3" → 3; anything else → null. */
export function parseNumber(value: string): number | null {
  const s = value.trim().replace(/\s+/g, "").replace(",", ".");
  if (!s) return null;
  const frac = /^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/.exec(s);
  if (frac) {
    const den = Number(frac[2]);
    return den === 0 ? null : Number(frac[1]) / den;
  }
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : null;
}

/** What may be typed into an open answer: digits, one sign, a point or comma, a slash. */
export function cleanTyped(value: string): string {
  return value
    .replace(/[^0-9.,/-]/g, "")
    .replace(/(?!^)-/g, "")
    .slice(0, 10);
}

/** The right answer of a slot, as the student would enter it ("B" or "2/15"). */
export function slotAnswer(slot: MilliySlot): string {
  const q = slot.question;
  return q.type === "match" ? q.items[slot.item].answer : q.answer;
}

/**
 * Closed slots: the letter must match. Open slots: any equal number counts
 * ("2/15", "4/30"), and so does a decimal of at least two places that rounds
 * to it ("0.13", "0,133" for 2/15).
 */
export function isCorrect(slot: MilliySlot, given: string | undefined): boolean {
  const value = (given ?? "").trim();
  if (!value) return false;
  const q = slot.question;
  if (q.type !== "open") return value.toUpperCase() === slotAnswer(slot);

  const got = parseNumber(value);
  if (got === null) return false;
  return [q.answer, ...(q.accepted ?? [])].some((form) => {
    const want = parseNumber(form);
    if (want === null) return false;
    if (Math.abs(got - want) < 1e-9) return true;
    const decimals = value.replace(",", ".").split(".")[1]?.length ?? 0;
    return decimals >= 2 && Math.abs(got - want) <= 0.5 * 10 ** -decimals + 1e-12;
  });
}

/* ── Scoring ─────────────────────────────────────────────────────────────── */

export type Tally = { earned: number; max: number; correct: number; total: number };

const emptyTally = (): Tally => ({ earned: 0, max: 0, correct: 0, total: 0 });

function add(t: Tally, slot: MilliySlot, ok: boolean) {
  t.max += slot.ball;
  t.total += 1;
  if (ok) {
    t.earned += slot.ball;
    t.correct += 1;
  }
}

const tidy = (t: Tally): Tally => ({ ...t, earned: round1(t.earned), max: round1(t.max) });

export type Breakdown = {
  overall: Tally;
  /** Earned balls scaled so the paper is out of 100, one decimal. */
  score: number;
  sections: Record<MilliySection, Tally>;
  topics: Record<MilliyTopic, Tally>;
};

export function breakdown(slots: MilliySlot[], answers: Record<string, string>): Breakdown {
  const overall = emptyTally();
  const sections = Object.fromEntries(SECTIONS.map((s) => [s, emptyTally()])) as Record<MilliySection, Tally>;
  const topics = Object.fromEntries(TOPICS.map((t) => [t, emptyTally()])) as Record<MilliyTopic, Tally>;
  for (const slot of slots) {
    const ok = isCorrect(slot, answers[slot.key]);
    add(overall, slot, ok);
    add(sections[slot.section], slot, ok);
    add(topics[slot.topic], slot, ok);
  }
  const score = overall.max > 0 ? round1((overall.earned / overall.max) * 100) : 0;
  return {
    overall: tidy(overall),
    score,
    sections: Object.fromEntries(SECTIONS.map((s) => [s, tidy(sections[s])])) as Record<MilliySection, Tally>,
    topics: Object.fromEntries(TOPICS.map((t) => [t, tidy(topics[t])])) as Record<MilliyTopic, Tally>,
  };
}

/* ── Certificate grade ───────────────────────────────────────────────────── */

/** The grade a score earns, or null below the lowest threshold. */
export function gradeFor(score: number, grades: MilliyGrade[] = bank.grades): MilliyGrade | null {
  return grades.find((g) => score >= g.min) ?? null;
}

/** The next grade up and how many points are missing, or null at the top. */
export function nextGrade(score: number, grades: MilliyGrade[] = bank.grades): { grade: MilliyGrade; missing: number } | null {
  const above = [...grades].reverse().find((g) => g.min > score);
  return above ? { grade: above, missing: round1(above.min - score) } : null;
}
