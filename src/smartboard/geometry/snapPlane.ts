import { cross, dot, lerp, normalize, sub, type Vec3 } from "./vec";
import type { Plane } from "./plane";
import type { Polyhedron } from "./polyhedron";

/** Candidate "textbook" planes: every plane through three vertices or edge midpoints of the solid. */
const cache = new Map<string, Plane[]>();

function candidatePlanes(solid: Polyhedron): Plane[] {
  const hit = cache.get(solid.id);
  if (hit) return hit;
  const pts: Vec3[] = [...solid.vertices, ...solid.edges.map(([a, b]) => lerp(solid.vertices[a], solid.vertices[b], 0.5))];
  const seen = new Set<string>();
  const out: Plane[] = [];
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 1; j < pts.length; j++)
      for (let k = j + 1; k < pts.length; k++) {
        const n = cross(sub(pts[j], pts[i]), sub(pts[k], pts[i]));
        const len = Math.hypot(...n);
        if (len < 1e-9) continue; // collinear
        let nn = normalize(n);
        let d = dot(nn, pts[i]);
        // Same plane can be described by n or −n: pick a canonical sign.
        const lead = nn.find((c) => Math.abs(c) > 1e-9) ?? 0;
        if (lead < 0 || (d < -1e-9)) { nn = [-nn[0], -nn[1], -nn[2]]; d = -d; }
        const key = [...nn, d].map((c) => Math.round(c * 1e4)).join(",");
        if (!seen.has(key)) {
          seen.add(key);
          out.push({ n: nn, d });
        }
      }
  cache.set(solid.id, out);
  return out;
}

/**
 * Snaps a freehand plane to a nice one (through vertices / midpoints) when it is close:
 * normals within ~7° and the offset within 6% of the solid's size. Otherwise returns it unchanged.
 */
export function snapPlane(solid: Polyhedron, plane: Plane): Plane {
  const size = Math.max(...solid.vertices.map((v) => Math.hypot(...v)));
  let best: Plane | null = null;
  let bestScore = Infinity;
  for (const c of candidatePlanes(solid)) {
    const cos = dot(c.n, plane.n);
    const sign = cos < 0 ? -1 : 1;
    const angle = Math.acos(Math.min(1, Math.abs(cos)));
    const dd = Math.abs(plane.d - sign * c.d) / size;
    if (angle < 0.12 && dd < 0.06) {
      const score = angle / 0.12 + dd / 0.06;
      if (score < bestScore) {
        bestScore = score;
        best = sign < 0 ? { n: [-c.n[0], -c.n[1], -c.n[2]], d: -c.d } : c;
      }
    }
  }
  return best ?? plane;
}
