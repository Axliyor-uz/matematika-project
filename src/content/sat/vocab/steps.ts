/**
 * The three steps of a set, as in the book: look at the words, read the passage, take the quiz.
 * What this browser remembers about them. Pure functions. The reviews of single words are in progress.ts.
 */
import type { SatIndex, SatSetInfo } from "./words";

export const SET_STEPS = ["words", "passage", "quiz"] as const;
export type SetStep = (typeof SET_STEPS)[number];

export interface QuizScore {
  right: number;
  total: number;
}

export interface SetProgress {
  words: boolean;
  passage: boolean;
  /** The options that were chosen in the quiz that is open, in the order of the questions. -1 is "I don't know". */
  picks: number[];
  /** The best result of the quiz. null until it was taken to the end. */
  best: QuizScore | null;
}

export interface SetsState {
  /** The set that the learner used last. */
  current: string | null;
  sets: Record<string, SetProgress>;
}

export const EMPTY_SETS: SetsState = { current: null, sets: {} };
const FRESH: SetProgress = { words: false, passage: false, picks: [], best: null };

export const progressOf = (state: SetsState, id: string): SetProgress => state.sets[id] ?? FRESH;

const update = (state: SetsState, id: string, change: Partial<SetProgress>): SetsState => ({
  current: id,
  sets: { ...state.sets, [id]: { ...progressOf(state, id), ...change } },
});

export function finishStep(state: SetsState, id: string, step: "words" | "passage"): SetsState {
  return update(state, id, { [step]: true });
}

/** The answers of a quiz that was left in the middle. A finished quiz starts from the beginning. */
export function openPicks(state: SetsState, id: string, total: number): number[] {
  const { picks } = progressOf(state, id);
  return picks.length < total ? picks : [];
}

export const rightCount = (picks: readonly number[], answers: readonly number[]) => picks.filter((pick, i) => pick === answers[i]).length;

/** One more answer. After the last one the result is kept when it is the best. */
export function answerQuiz(state: SetsState, id: string, pick: number, answers: readonly number[]): SetsState {
  const total = answers.length;
  const picks = [...openPicks(state, id, total), pick];
  if (picks.length < total) return update(state, id, { picks });
  const right = rightCount(picks, answers);
  const before = progressOf(state, id).best;
  return update(state, id, { picks: [], best: before && before.right >= right ? before : { right, total } });
}

export function isDone(progress: SetProgress, step: SetStep): boolean {
  return step === "quiz" ? progress.best !== null : progress[step];
}

/** What comes next in a set: the step after the last one that is done. null after the quiz. */
export function nextStep(progress: SetProgress): SetStep | null {
  if (progress.best) return null;
  if (progress.passage || progress.picks.length > 0) return "quiz";
  return progress.words ? "passage" : "words";
}

/** The order of the sets for a learner: first the words from real exams, then the 400 words of College Panda. */
export function setOrder(index: SatIndex): SatSetInfo[] {
  return [...index.sets].sort((a, b) => Number(b.part === "sat-words") - Number(a.part === "sat-words") || a.set - b.set);
}

/** Where to go on: the set that was used last, or the next one that is not finished. null when all are finished. */
export function setToContinue(state: SetsState, order: readonly SatSetInfo[]): { set: SatSetInfo; step: SetStep } | null {
  const from = Math.max(0, order.findIndex((set) => set.id === state.current));
  for (const set of [...order.slice(from), ...order.slice(0, from)]) {
    const step = nextStep(progressOf(state, set.id));
    if (step) return { set, step };
  }
  return null;
}
