import type { Stroke } from "../board/types";
import { DemoRecognizer } from "./demo";
import { groupIntoLines } from "./lines";
import { MyScriptRecognizer } from "./myscript";
import { rasterize } from "./rasterize";
import { RecognizerError, type MathRecognizer, type Recognition } from "./types";
import { VisionLLMRecognizer } from "./vision";

export * from "./types";

/** The provider used for real handwriting. Switch with NEXT_PUBLIC_RECOGNIZER (vision | myscript). */
export function getRecognizer(): MathRecognizer {
  return process.env.NEXT_PUBLIC_RECOGNIZER === "myscript" ? new MyScriptRecognizer() : new VisionLLMRecognizer();
}

export type LineResult = { strokes: Stroke[]; result: Recognition | null; error: RecognizerError | null };

/**
 * Recognizes handwriting line by line, in parallel. Never throws: each line carries its own
 * result or error, and the drawing is never blocked while this runs.
 */
export async function recognizeLines(strokes: Stroke[], locale: string): Promise<LineResult[]> {
  const demo = new DemoRecognizer();
  const real = getRecognizer();
  return Promise.all(
    groupIntoLines(strokes).map(async (line): Promise<LineResult> => {
      const input = { strokes: line, locale, image: "" };
      try {
        return { strokes: line, result: await demo.recognize(input), error: null };
      } catch {
        /* not demo ink */
      }
      try {
        return { strokes: line, result: await real.recognize({ ...input, image: rasterize(line) }), error: null };
      } catch (e) {
        return { strokes: line, result: null, error: e instanceof RecognizerError ? e : new RecognizerError("failed") };
      }
    }),
  );
}
