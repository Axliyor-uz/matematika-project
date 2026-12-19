import { RecognizerError, type MathRecognizer, type Recognition, type RecognizeInput } from "./types";

/**
 * Reads the seeded demo's handwriting: its strokes carry a `hint` with the text they spell.
 * Real handwriting has no hint, so it is passed on to the next recognizer.
 */
export class DemoRecognizer implements MathRecognizer {
  readonly id = "demo";

  async recognize({ strokes }: RecognizeInput): Promise<Recognition> {
    const hints = new Set(strokes.map((s) => s.hint));
    const [hint] = [...hints];
    if (hints.size !== 1 || !hint) throw new RecognizerError("unavailable", "not demo ink");
    return { latex: hint, ascii: hint.replace(/\\/g, ""), confidence: 0.96 };
  }
}
