import type { Stroke } from "../board/types";
import { simplifyPolyline, type P } from "./shape";

type Seg = { a: P; b: P; len: number; angle: number };

/**
 * Cube sketch heuristic. A hand-drawn cube is ~12 line segments that fall into
 * THREE direction families (e.g. horizontal, vertical, receding diagonal).
 *
 * 1. Break every stroke into straight segments (Ramer–Douglas–Peucker).
 * 2. Drop tiny segments; angles are taken modulo 180° (a line has no direction).
 * 3. Cluster angles greedily within ±16°.
 * 4. It is a cube when ≥ 8 segments exist, the three biggest families hold ≥ 80% of
 *    them, each family has ≥ 2 segments, the families are ≥ 20° apart, and the
 *    drawing is not very long and thin.
 */
export function looksLikeCube(strokes: Stroke[]): boolean {
  const all = strokes.flatMap((s) => s.points.map(([x, y]) => ({ x, y })));
  if (all.length < 8) return false;
  const xs = all.map((p) => p.x), ys = all.map((p) => p.y);
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  const diag = Math.hypot(w, h);
  if (diag < 60 || Math.min(w, h) / Math.max(w, h) < 0.4) return false;

  const segs: Seg[] = [];
  for (const s of strokes) {
    const pts = s.points.map(([x, y]) => ({ x, y }));
    const poly = simplifyPolyline(pts, diag * 0.035);
    for (let i = 1; i < poly.length; i++) {
      const a = poly[i - 1], b = poly[i];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      if (len < diag * 0.12) continue;
      segs.push({ a, b, len, angle: ((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 180) % 180 });
    }
  }
  if (segs.length < 8) return false;

  const angDiff = (p: number, q: number) => Math.min(Math.abs(p - q), 180 - Math.abs(p - q));
  const clusters: { angle: number; members: Seg[] }[] = [];
  for (const seg of [...segs].sort((p, q) => q.len - p.len)) {
    const c = clusters.find((k) => angDiff(k.angle, seg.angle) <= 16);
    if (c) c.members.push(seg);
    else clusters.push({ angle: seg.angle, members: [seg] });
  }
  clusters.sort((p, q) => q.members.length - p.members.length);
  const top = clusters.slice(0, 3);
  if (top.length < 3 || top.some((c) => c.members.length < 2)) return false;
  if (top.reduce((n, c) => n + c.members.length, 0) < segs.length * 0.8) return false;
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (angDiff(top[i].angle, top[j].angle) < 20) return false;
  return true;
}
