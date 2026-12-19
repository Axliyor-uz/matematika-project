/**
 * Shape recognition for "Clean up shape".
 *
 * Single strokes use the $1 unistroke recognizer (Wobbrock, Wilson & Li 2007):
 * resample to 64 points → rotate so the first point is at angle 0 → scale to a square →
 * move the centroid to the origin → compare with templates by average point distance.
 * Templates are generated in code (line, circle, triangle, rectangle), starting at several
 * corners and in both directions, since a stroke can begin anywhere.
 */
export type P = { x: number; y: number };
export type ShapeName = "line" | "circle" | "triangle" | "rectangle";
export type ShapeMatch = { name: ShapeName; score: number };

const N = 64;
const SIZE = 250;

const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const centroid = (pts: P[]): P => ({ x: pts.reduce((s, p) => s + p.x, 0) / pts.length, y: pts.reduce((s, p) => s + p.y, 0) / pts.length });
export const pathLength = (pts: P[]) => pts.reduce((s, p, i) => (i ? s + dist(pts[i - 1], p) : 0), 0);

export function resample(points: P[], n = N): P[] {
  const pts = points.map((p) => ({ ...p }));
  const step = pathLength(pts) / (n - 1);
  if (!(step > 0)) return Array.from({ length: n }, () => ({ ...pts[0] }));
  const out: P[] = [pts[0]];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    let d = dist(pts[i - 1], pts[i]);
    while (acc + d >= step) {
      const t = (step - acc) / d;
      const q = { x: pts[i - 1].x + t * (pts[i].x - pts[i - 1].x), y: pts[i - 1].y + t * (pts[i].y - pts[i - 1].y) };
      out.push(q);
      pts.splice(i, 0, q);
      d = dist(q, pts[i + 1]);
      acc = 0;
      i++;
    }
    acc += d;
  }
  while (out.length < n) out.push({ ...pts[pts.length - 1] });
  return out.slice(0, n);
}

function rotateBy(pts: P[], angle: number): P[] {
  const c = centroid(pts);
  const cos = Math.cos(angle), sin = Math.sin(angle);
  return pts.map((p) => ({ x: (p.x - c.x) * cos - (p.y - c.y) * sin + c.x, y: (p.x - c.x) * sin + (p.y - c.y) * cos + c.y }));
}

function normalize(points: P[]): P[] {
  let pts = resample(points);
  const c = centroid(pts);
  pts = rotateBy(pts, -Math.atan2(pts[0].y - c.y, pts[0].x - c.x));
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const w = Math.max(...xs) - Math.min(...xs) || 1, h = Math.max(...ys) - Math.min(...ys) || 1;
  pts = pts.map((p) => ({ x: (p.x * SIZE) / w, y: (p.y * SIZE) / h }));
  const c2 = centroid(pts);
  return pts.map((p) => ({ x: p.x - c2.x, y: p.y - c2.y }));
}

const pathDistance = (a: P[], b: P[]) => a.reduce((s, p, i) => s + dist(p, b[i]), 0) / a.length;

/** Smallest path distance over rotations within ±45° (scanned in 3° steps; plenty for clean-up). */
function bestDistance(pts: P[], tpl: P[]): number {
  let best = Infinity;
  for (let a = -45; a <= 45; a += 3) best = Math.min(best, pathDistance(rotateBy(pts, (a * Math.PI) / 180), tpl));
  return best;
}

/** A closed polyline through the corners, traced from `start` in one direction. */
function trace(corners: P[], start: number, reverse: boolean, closed = true): P[] {
  const c = reverse ? [...corners].reverse() : corners;
  const rotated = [...c.slice(start % c.length), ...c.slice(0, start % c.length)];
  return closed ? [...rotated, rotated[0]] : rotated;
}

const circlePoints = (start: number, reverse: boolean): P[] =>
  Array.from({ length: 65 }, (_, i) => {
    const a = start + ((reverse ? -1 : 1) * i * 2 * Math.PI) / 64;
    return { x: Math.cos(a) * 100, y: Math.sin(a) * 100 };
  });

const TEMPLATES: { name: ShapeName; pts: P[] }[] = (() => {
  const out: { name: ShapeName; pts: P[] }[] = [];
  const add = (name: ShapeName, raw: P[]) => out.push({ name, pts: normalize(raw) });
  const tri = [{ x: 50, y: 0 }, { x: 100, y: 87 }, { x: 0, y: 87 }];
  const rect = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 70 }, { x: 0, y: 70 }];
  for (const reverse of [false, true]) {
    for (let s = 0; s < 3; s++) add("triangle", trace(tri, s, reverse));
    for (let s = 0; s < 4; s++) add("rectangle", trace(rect, s, reverse));
    for (let s = 0; s < 4; s++) add("circle", circlePoints((s * Math.PI) / 2, reverse));
  }
  return out;
})();

/** Best matching shape for one stroke, or null when it does not look like any of them. */
export function recognizeShape(points: P[]): ShapeMatch | null {
  if (points.length < 3 || pathLength(points) < 20) return null;
  const len = pathLength(points);
  // $1 scales both axes to the same size, which blows up the noise of a (nearly) 1-D stroke,
  // so straight lines are detected directly: the chord is almost as long as the path.
  if (dist(points[0], points[points.length - 1]) / len > 0.92) return { name: "line", score: 0.95 };
  const pts = normalize(points);
  const half = 0.5 * Math.sqrt(2 * SIZE * SIZE);
  let best: ShapeMatch | null = null;
  for (const t of TEMPLATES) {
    const score = 1 - bestDistance(pts, t.pts) / half;
    if (!best || score > best.score) best = { name: t.name, score };
  }
  if (!best) return null;
  // A closed shape must really be closed.
  if (dist(points[0], points[points.length - 1]) >= len * 0.3) return null;
  return best.score >= 0.8 ? best : null;
}

/** Ramer–Douglas–Peucker: keeps only the points that matter to the polyline's shape. */
export function simplifyPolyline(pts: P[], eps: number): P[] {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]];
  let idx = 0, max = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = pointToSegment(pts[i], a, b);
    if (d > max) { max = d; idx = i; }
  }
  if (max <= eps) return [a, b];
  return [...simplifyPolyline(pts.slice(0, idx + 1), eps).slice(0, -1), ...simplifyPolyline(pts.slice(idx), eps)];
}

export function pointToSegment(p: P, a: P, b: P) {
  const l2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
  if (l2 === 0) return dist(p, a);
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / l2));
  return dist(p, { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });
}

/** The clean outline for a recognized stroke (dense enough for smooth rendering). */
export function cleanShape(name: ShapeName, points: P[]): P[] {
  const xs = points.map((p) => p.x), ys = points.map((p) => p.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const densify = (corners: P[], closed: boolean) => {
    const out: P[] = [];
    const list = closed ? [...corners, corners[0]] : corners;
    for (let i = 1; i < list.length; i++) {
      const steps = Math.max(2, Math.ceil(dist(list[i - 1], list[i]) / 6));
      for (let s = 0; s < steps; s++) out.push({ x: list[i - 1].x + ((list[i].x - list[i - 1].x) * s) / steps, y: list[i - 1].y + ((list[i].y - list[i - 1].y) * s) / steps });
    }
    out.push(list[list.length - 1]);
    return out;
  };
  switch (name) {
    case "line":
      return densify([points[0], points[points.length - 1]], false);
    case "rectangle":
      return densify([{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }], true);
    case "circle": {
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2, ry = (y1 - y0) / 2;
      return Array.from({ length: 73 }, (_, i) => ({ x: cx + rx * Math.cos((i * Math.PI) / 36), y: cy + ry * Math.sin((i * Math.PI) / 36) }));
    }
    case "triangle": {
      // The three corners that stay after simplification (fall back to the bounding triangle).
      const diag = Math.hypot(x1 - x0, y1 - y0);
      let corners = simplifyPolyline(points, diag * 0.12);
      if (dist(corners[0], corners[corners.length - 1]) < diag * 0.2) corners = corners.slice(0, -1);
      if (corners.length !== 3) corners = [{ x: (x0 + x1) / 2, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }];
      return densify(corners, true);
    }
  }
}
