/**
 * Turns y = f(x) into polylines for drawing. The curve is cut into separate
 * pieces wherever it jumps over an asymptote (1/x, tan x), leaves the real
 * numbers (sqrt of a negative) or has a true jump (piecewise), so the plotter
 * never draws a line across a gap.
 */
export type Pt = { x: number; y: number };

export type SampleOptions = {
  x0: number;
  x1: number;
  /** Visible y range — decides what counts as "far away". */
  y0: number;
  y1: number;
  /** Plot width in pixels; one sample per ~1.5 px. */
  width: number;
};

const BIG = 1e9;

export function sampleCurve(f: (x: number) => number, o: SampleOptions): Pt[][] {
  const n = Math.max(32, Math.ceil(o.width / 1.5));
  const dx = (o.x1 - o.x0) / n;
  const height = o.y1 - o.y0;
  const pieces: Pt[][] = [];
  let current: Pt[] = [];
  let prev: Pt | null = null;
  const flush = () => {
    if (current.length > 1) pieces.push(current);
    current = [];
  };

  for (let i = 0; i <= n; i++) {
    const x = o.x0 + i * dx;
    const y = f(x);
    if (!Number.isFinite(y) || Math.abs(y) > BIG) {
      flush();
      prev = null;
      continue;
    }
    const pt = { x, y };
    if (prev && Math.abs(y - prev.y) > 0.1 * height && isBreak(f, prev, pt, height)) {
      flush();
    }
    current.push(pt);
    prev = pt;
  }
  flush();
  return pieces;
}

/**
 * A big step between two neighbouring samples is either a very steep but
 * continuous curve (y = 1000x) or a real break (asymptote / jump). Bisect the
 * gap: the continuous curve gets closer to itself, a break keeps its size.
 */
function isBreak(f: (x: number) => number, a: Pt, b: Pt, height: number) {
  let lo = a;
  let hi = b;
  for (let i = 0; i < 30; i++) {
    const mx = (lo.x + hi.x) / 2;
    const my = f(mx);
    if (!Number.isFinite(my)) return true;
    const mid = { x: mx, y: my };
    // keep the half that still carries the larger step
    if (Math.abs(mid.y - lo.y) >= Math.abs(hi.y - mid.y)) hi = mid;
    else lo = mid;
  }
  return Math.abs(hi.y - lo.y) > 0.25 * height;
}
