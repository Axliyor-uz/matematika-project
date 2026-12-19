import { getStroke } from "perfect-freehand";
import { resolveColor, type InkPoint, type Stroke, type Theme } from "../board/types";

/** Outline polygon of a stroke → Path2D. Cached per stroke object (strokes are immutable). */
const cache = new WeakMap<Stroke, Path2D>();

export function strokeOutline(s: Stroke): number[][] {
  const real = s.points.some((p) => p[2] !== 0.5);
  return getStroke(s.points.map(([x, y, p]) => [x, y, p]), {
    size: s.kind === "highlighter" ? s.width * 4 : s.width,
    thinning: s.kind === "highlighter" ? 0 : 0.5,
    smoothing: 0.5,
    streamline: 0.4,
    simulatePressure: !real,
    last: true,
  });
}

export function strokePath(s: Stroke): Path2D {
  let path = cache.get(s);
  if (!path) {
    path = new Path2D();
    const o = strokeOutline(s);
    if (o.length) {
      path.moveTo(o[0][0], o[0][1]);
      for (let i = 1; i < o.length; i++) {
        const [x, y] = o[i];
        const [px, py] = o[i - 1];
        path.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
      }
      path.closePath();
    }
    cache.set(s, path);
  }
  return path;
}

export function paintStroke(ctx: CanvasRenderingContext2D, s: Stroke, theme: Theme) {
  ctx.save();
  ctx.fillStyle = resolveColor(s.color, theme);
  ctx.globalAlpha = s.kind === "highlighter" ? 0.35 : 1;
  ctx.fill(strokePath(s));
  ctx.restore();
}

export type Rect = { x: number; y: number; w: number; h: number };

export function strokeBounds(s: Stroke): Rect {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of s.points) {
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

export function unionRects(rects: Rect[]): Rect | null {
  if (!rects.length) return null;
  const x0 = Math.min(...rects.map((r) => r.x));
  const y0 = Math.min(...rects.map((r) => r.y));
  const x1 = Math.max(...rects.map((r) => r.x + r.w));
  const y1 = Math.max(...rects.map((r) => r.y + r.h));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** Ray-casting point-in-polygon test (used by the lasso). */
export function inPolygon(x: number, y: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** A stroke is lassoed when most of its points are inside the loop. */
export function strokeInLasso(s: Stroke, poly: [number, number][]): boolean {
  if (poly.length < 3) return false;
  const inside = s.points.filter(([x, y]) => inPolygon(x, y, poly)).length;
  return inside >= Math.max(1, s.points.length * 0.6);
}

/** Distance from point (px, py) to the segment a–b. */
function distToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax, dy = by - ay;
  const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

/** Does the eraser circle touch the stroke? Checks the segments between points, not just the points. */
export function touchesCircle(s: Stroke, cx: number, cy: number, r: number): boolean {
  const reach = r + s.width / 2;
  const pts = s.points;
  if (pts.length === 1) return Math.hypot(pts[0][0] - cx, pts[0][1] - cy) <= reach;
  for (let i = 1; i < pts.length; i++)
    if (distToSegment(cx, cy, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]) <= reach) return true;
  return false;
}

/** Inserts points so no two neighbours are further apart than `step` (the eraser needs fine-grained points to cut at). */
export function densify(points: InkPoint[], step = 3): InkPoint[] {
  const out: InkPoint[] = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const [ax, ay, ap] = points[i - 1];
    const [bx, by, bp] = points[i];
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) / step);
    for (let k = 1; k < n; k++) out.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n, ap + ((bp - ap) * k) / n]);
    out.push(points[i]);
  }
  return out;
}

/**
 * Partial erase: removes the points under the eraser and splits the stroke into the
 * pieces that remain. Pieces with fewer than two points are dropped.
 */
export function eraseFrom(s: Stroke, cx: number, cy: number, r: number, newId: () => string): Stroke[] | null {
  if (!touchesCircle(s, cx, cy, r)) return null;
  const pieces: InkPoint[][] = [];
  let run: InkPoint[] = [];
  for (const p of densify(s.points)) {
    if (Math.hypot(p[0] - cx, p[1] - cy) <= r + s.width / 2) {
      if (run.length) pieces.push(run);
      run = [];
    } else run.push(p);
  }
  if (run.length) pieces.push(run);
  return pieces.filter((p) => p.length >= 2).map((points, i) => ({ ...s, id: i === 0 ? s.id : newId(), points }));
}

/** Total length of a stroke polyline. */
export function strokeLength(points: InkPoint[]) {
  let sum = 0;
  for (let i = 1; i < points.length; i++) sum += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
  return sum;
}

/** Thin out a polyline so it stays small once saved (points closer than `min` are dropped). */
export function simplify(points: InkPoint[], min = 0.8): InkPoint[] {
  if (points.length < 3) return points;
  const out: InkPoint[] = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const last = out[out.length - 1];
    if (Math.hypot(points[i][0] - last[0], points[i][1] - last[1]) >= min) out.push(points[i]);
  }
  out.push(points[points.length - 1]);
  return out;
}
