import type { InkPoint, Stroke } from "../board/types";

/**
 * A tiny single-stroke handwriting font used only by the seeded demo, so the demo can "write"
 * equations on the board. Glyph coordinates: x right, y down; baseline y = 14, x-height top y = 5,
 * capital top y = 0, descender y = 19.
 */
type G = [number, number][][];
const GLYPHS: Record<string, { w: number; s: G }> = {
  y: { w: 9, s: [[[0, 5], [4, 14]], [[8, 5], [2, 19]]] },
  x: { w: 9, s: [[[0, 5], [8, 14]], [[8, 5], [0, 14]]] },
  A: { w: 11, s: [[[0, 14], [5, 0], [10, 14]], [[2, 9], [8, 9]]] },
  B: { w: 9, s: [[[0, 0], [0, 14]], [[0, 0], [6, 0], [8, 2], [8, 5], [6, 7], [0, 7], [6, 7], [8, 9], [8, 12], [6, 14], [0, 14]]] },
  s: { w: 8, s: [[[8, 6], [5, 5], [2, 6], [2, 8], [6, 10], [8, 12], [6, 14], [2, 14], [0, 13]]] },
  i: { w: 5, s: [[[3, 5], [3, 14]], [[3, 1], [3, 2]]] },
  n: { w: 9, s: [[[0, 5], [0, 14]], [[0, 8], [3, 5], [6, 5], [8, 8], [8, 14]]] },
  "=": { w: 10, s: [[[0, 8], [9, 8]], [[0, 12], [9, 12]]] },
  "+": { w: 10, s: [[[4.5, 6], [4.5, 14]], [[0, 10], [9, 10]]] },
  "−": { w: 10, s: [[[0, 10], [9, 10]]] },
  "2": { w: 9, s: [[[0, 3], [2, 0], [6, 0], [8, 3], [6, 7], [0, 14], [8, 14]]] },
  "3": { w: 9, s: [[[0, 2], [3, 0], [7, 0], [8, 3], [6, 6], [3, 7], [7, 8], [9, 11], [7, 14], [3, 14], [0, 12]]] },
  " ": { w: 6, s: [] },
};

/** Small deterministic wobble so the writing looks hand-made, not typeset. */
const wobble = (seed: number) => Math.sin(seed * 12.9898) * 43758.5453 % 1;

export type Handwriting = { strokes: Stroke[]; width: number };

/**
 * Builds strokes for `text` starting at (x, y) (top-left of the capital line).
 * "²" is written as a small raised 2. `id` makes stroke ids unique; `hint` tags them for the demo recognizer.
 */
export function handwrite(text: string, x: number, y: number, size: number, color: string, hint: string, id: string): Handwriting {
  const strokes: Stroke[] = [];
  let cursor = x;
  let n = 0;
  for (const ch of text) {
    const sup = ch === "²";
    const g = GLYPHS[sup ? "2" : ch];
    if (!g) continue;
    const k = sup ? size * 0.55 : size;
    const dy = sup ? -size * 3 : 0;
    for (const path of g.s) {
      n++;
      const pts: InkPoint[] = [];
      path.forEach(([gx, gy], i) => {
        // add intermediate points between corners so perfect-freehand has something to smooth
        const prev = path[i - 1];
        const steps = prev ? 4 : 1;
        for (let st = 1; st <= steps; st++) {
          const px = prev ? prev[0] + ((gx - prev[0]) * st) / steps : gx;
          const py = prev ? prev[1] + ((gy - prev[1]) * st) / steps : gy;
          pts.push([cursor + px * k + wobble(n * 7 + i + st) * k * 0.25, y + dy + py * k + wobble(n * 3 + i * 2 + st) * k * 0.25, 0.5]);
        }
      });
      strokes.push({ id: `${id}-${n}`, points: pts, color, width: 3.2, kind: "pen", hint });
    }
    cursor += (g.w + 2.5) * k;
  }
  return { strokes, width: cursor - x };
}
