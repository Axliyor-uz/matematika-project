import type { Stroke } from "../board/types";

/** What every recognizer returns (the backend answers with exactly this JSON). */
export type Recognition = { latex: string; ascii: string; confidence: number };

export type RecognizeInput = {
  /** PNG of the handwriting, black on white, as a data URL. */
  image: string;
  strokes: Stroke[];
  locale: string;
};

/**
 * A handwriting-to-math provider. To add one: implement this interface and return it from
 * `getRecognizer()` in `./index.ts` (see README, "Adding a recognizer").
 */
export interface MathRecognizer {
  readonly id: string;
  recognize(input: RecognizeInput): Promise<Recognition>;
}

export type RecognizerErrorCode = "unavailable" | "rate_limited" | "failed";

export class RecognizerError extends Error {
  constructor(public code: RecognizerErrorCode, message: string = code) {
    super(message);
  }
}

/** Validates an unknown value as a Recognition (never trust a JSON body, even our own). */
export function asRecognition(value: unknown): Recognition {
  if (!value || typeof value !== "object") throw new RecognizerError("failed", "not an object");
  const v = value as Record<string, unknown>;
  const latex = typeof v.latex === "string" ? v.latex.trim() : "";
  const ascii = typeof v.ascii === "string" ? v.ascii.trim() : "";
  const confidence = typeof v.confidence === "number" && Number.isFinite(v.confidence) ? Math.min(1, Math.max(0, v.confidence)) : 0;
  if (!latex && !ascii) throw new RecognizerError("failed", "empty result");
  return { latex: latex || ascii, ascii: ascii || latex, confidence };
}
