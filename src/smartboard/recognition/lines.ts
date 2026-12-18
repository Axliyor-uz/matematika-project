import type { Stroke } from "../board/types";
import { strokeBounds } from "../ink/draw";

/**
 * Splits handwriting into lines of text, top to bottom: a stroke joins a line when its
 * vertical centre falls inside that line's band (with some slack for sub/superscripts).
 */
export function groupIntoLines(strokes: Stroke[]): Stroke[][] {
  const items = strokes.map((s) => ({ s, b: strokeBounds(s) })).sort((a, b) => a.b.y + a.b.h / 2 - (b.b.y + b.b.h / 2));
  // Flat strokes such as "=" or "−" are almost zero tall: slack must come from the typical glyph size.
  const heights = items.map((i) => i.b.h).sort((a, b) => a - b);
  const typical = Math.max(8, heights[Math.floor(heights.length / 2)] ?? 0);
  const lines: { y0: number; y1: number; items: typeof items }[] = [];
  for (const it of items) {
    const cy = it.b.y + it.b.h / 2;
    const line = lines.find((l) => {
      const slack = Math.max((l.y1 - l.y0) * 0.35, typical * 0.9);
      return cy >= l.y0 - slack && cy <= l.y1 + slack;
    });
    if (line) {
      line.items.push(it);
      line.y0 = Math.min(line.y0, it.b.y);
      line.y1 = Math.max(line.y1, it.b.y + it.b.h);
    } else lines.push({ y0: it.b.y, y1: it.b.y + it.b.h, items: [it] });
  }
  return lines
    .sort((a, b) => a.y0 - b.y0)
    .map((l) => l.items.sort((a, b) => a.b.x - b.b.x).map((i) => i.s));
}
