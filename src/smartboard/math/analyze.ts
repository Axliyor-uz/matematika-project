import type { Pt } from "./sample";

/** Points of interest on a curve, found numerically on the visible range. */
export type Mark = { x: number; y: number; kind: "root" | "min" | "max" | "intersection" };

/** Bisection for a sign change of g on [a, b]. */
function bisect(g: (x: number) => number, a: number, b: number, iterations = 50) {
  let lo = a;
  let hi = b;
  let glo = g(lo);
  for (let i = 0; i < iterations; i++) {
    const mid = (lo + hi) / 2;
    const gm = g(mid);
    if (!Number.isFinite(gm)) return NaN;
    if (Math.sign(gm) === Math.sign(glo)) { lo = mid; glo = gm; } else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Roots of g on [x0, x1]: sign changes found on a grid, refined by bisection, spurious poles dropped. */
export function findRoots(g: (x: number) => number, x0: number, x1: number, samples = 400): number[] {
  const out: number[] = [];
  let px = x0;
  let pv = g(px);
  for (let i = 1; i <= samples; i++) {
    const x = x0 + ((x1 - x0) * i) / samples;
    const v = g(x);
    if (Number.isFinite(pv) && Number.isFinite(v)) {
      if (pv === 0) out.push(px);
      else if (pv * v < 0) {
        const r = bisect(g, px, x);
        // 1/x changes sign at its pole — a pole is not a root.
        if (Number.isFinite(r) && Math.abs(g(r)) < 1e-6 * Math.max(1, Math.abs(pv), Math.abs(v))) out.push(r);
      }
    }
    px = x;
    pv = v;
  }
  return dedupe(out, (x1 - x0) * 1e-6);
}

const dedupe = (xs: number[], eps: number) => xs.filter((x, i) => xs.findIndex((y) => Math.abs(x - y) <= eps) === i);

/** Local extrema: roots of the numerical derivative where its sign flips. */
export function findExtrema(f: (x: number) => number, x0: number, x1: number): Mark[] {
  const h = (x1 - x0) * 1e-5;
  const d = (x: number) => (f(x + h) - f(x - h)) / (2 * h);
  const out: Mark[] = [];
  for (const x of findRoots(d, x0, x1, 600)) {
    const y = f(x);
    if (!Number.isFinite(y)) continue;
    const kind = f(x - 1000 * h) > y && f(x + 1000 * h) > y ? "min" : f(x - 1000 * h) < y && f(x + 1000 * h) < y ? "max" : null;
    if (kind) out.push({ x, y, kind });
  }
  return out;
}

export type Curve = { f: (x: number) => number; sampled?: Pt[][] };

/** Roots and extrema of each curve plus every crossing between two curves. */
export function analyze(curves: Curve[], x0: number, x1: number): Mark[][] {
  const marks = curves.map((c) => [
    ...findRoots(c.f, x0, x1).map((x): Mark => ({ x, y: 0, kind: "root" })),
    ...findExtrema(c.f, x0, x1),
  ]);
  const crossings: Mark[] = [];
  for (let i = 0; i < curves.length; i++)
    for (let j = i + 1; j < curves.length; j++)
      for (const x of findRoots((t) => curves[i].f(t) - curves[j].f(t), x0, x1))
        crossings.push({ x, y: curves[i].f(x), kind: "intersection" });
  return [...marks, crossings];
}
