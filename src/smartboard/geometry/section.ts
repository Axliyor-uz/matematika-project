import { angleAt, distance, dot, sub, type Vec3 } from "./vec";
import { planeBasis, signedDistance, type Plane } from "./plane";
import type { Polyhedron } from "./polyhedron";

/** Where the plane meets the solid. */
export type Section =
  | { status: "none" }
  | { status: "point"; points: Vec3[] }
  | { status: "segment"; points: Vec3[] }
  | { status: "polygon"; polygon: SectionPolygon };

export type SectionPolygon = {
  /** Corners in order around the polygon (3D, in the solid's own coordinates). */
  points: Vec3[];
  /** The same corners in the plane's own 2D coordinates (stable, see planeBasis). */
  flat: [number, number][];
  /** Interior angle at every corner, degrees. */
  angles: number[];
  /** Length of the side from corner i to corner i+1. */
  sides: number[];
  area: number;
  type: PolygonType;
};

export type PolygonType = {
  sides: number;
  /** A refinement of the name, when there is one. */
  variant:
    | "equilateral" | "isosceles" | "right" | "scalene"
    | "square" | "rectangle" | "rhombus" | "parallelogram" | "trapezoid" | "quadrilateral"
    | "regular" | "irregular";
};

/** Two lengths / angles count as equal within this relative tolerance. */
const REL = 1e-6;
const near = (a: number, b: number, tol = REL) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));

/**
 * Cuts a convex polyhedron with a plane.
 *
 * 1. Signed distance s of every vertex to the plane (snapped to 0 within eps).
 * 2. Every edge contributes: its end vertex if that vertex lies in the plane,
 *    and the crossing point if its ends are strictly on opposite sides
 *    (t = s_a / (s_a − s_b) along the edge).
 * 3. Duplicates (vertices shared by several edges) are merged within eps.
 * 4. The surviving points all lie in the plane and form a convex polygon, so
 *    sorting them by angle around their centroid gives the outline.
 *
 * One point = the plane only touches a vertex; two = it runs along an edge.
 */
export function cutSolid(solid: Polyhedron, plane: Plane, eps = 1e-9): Section {
  const size = Math.max(...solid.vertices.map((v) => Math.hypot(...v)), 1e-9);
  const tol = eps * size;
  const s = solid.vertices.map((v) => {
    const d = signedDistance(plane, v);
    return Math.abs(d) <= tol ? 0 : d;
  });

  const found: Vec3[] = [];
  const addUnique = (p: Vec3) => {
    if (!found.some((q) => distance(p, q) <= tol * 10)) found.push(p);
  };
  for (const [a, b] of solid.edges) {
    const va = solid.vertices[a];
    const vb = solid.vertices[b];
    if (s[a] === 0) addUnique(va);
    if (s[b] === 0) addUnique(vb);
    if (s[a] * s[b] < 0) {
      const t = s[a] / (s[a] - s[b]);
      addUnique([va[0] + (vb[0] - va[0]) * t, va[1] + (vb[1] - va[1]) * t, va[2] + (vb[2] - va[2]) * t]);
    }
  }

  if (found.length === 0) return { status: "none" };
  if (found.length === 1) return { status: "point", points: found };
  if (found.length === 2) return { status: "segment", points: found };

  const { origin, u, v } = planeBasis(plane);
  const flat0 = found.map((p): [number, number] => {
    const q = sub(p, origin);
    return [dot(q, u), dot(q, v)];
  });
  const cx = flat0.reduce((a, p) => a + p[0], 0) / flat0.length;
  const cy = flat0.reduce((a, p) => a + p[1], 0) / flat0.length;
  const order = flat0
    .map((_, i) => i)
    .sort((i, j) => Math.atan2(flat0[i][1] - cy, flat0[i][0] - cx) - Math.atan2(flat0[j][1] - cy, flat0[j][0] - cx));

  // All points collinear (can happen for grazing cuts): that is a segment, not a polygon.
  const points = order.map((i) => found[i]);
  const flat = order.map((i) => flat0[i]);
  const area = Math.abs(flat.reduce((acc, p, i) => {
    const q = flat[(i + 1) % flat.length];
    return acc + (p[0] * q[1] - q[0] * p[1]);
  }, 0)) / 2;
  if (area < 1e-12 * size * size) {
    const far = points.reduce((best, p) => (distance(p, points[0]) > distance(best, points[0]) ? p : best), points[0]);
    const far2 = points.reduce((best, p) => (distance(p, far) > distance(best, far) ? p : best), far);
    return { status: "segment", points: [far, far2] };
  }

  const n = points.length;
  const angles = points.map((p, i) => angleAt(points[(i + n - 1) % n], p, points[(i + 1) % n]));
  const sides = points.map((p, i) => distance(p, points[(i + 1) % n]));
  return { status: "polygon", polygon: { points, flat, angles, sides, area, type: classify(sides, angles, points) } };
}

/** Names the polygon: triangle kinds, special quadrilaterals, regular or irregular n-gons. */
export function classify(sides: number[], angles: number[], points: Vec3[]): PolygonType {
  const n = sides.length;
  const allSides = sides.every((x) => near(x, sides[0]));
  const allAngles = angles.every((x) => near(x, angles[0]));
  if (n === 3) {
    if (allSides) return { sides: 3, variant: "equilateral" };
    if (angles.some((a) => near(a, 90))) return { sides: 3, variant: "right" };
    const [a, b, c] = sides;
    if (near(a, b) || near(b, c) || near(a, c)) return { sides: 3, variant: "isosceles" };
    return { sides: 3, variant: "scalene" };
  }
  if (n === 4) {
    const rightAngles = angles.every((a) => near(a, 90));
    if (rightAngles && allSides) return { sides: 4, variant: "square" };
    if (rightAngles) return { sides: 4, variant: "rectangle" };
    const oppositeEqual = near(sides[0], sides[2]) && near(sides[1], sides[3]);
    if (oppositeEqual && allSides) return { sides: 4, variant: "rhombus" };
    if (oppositeEqual) return { sides: 4, variant: "parallelogram" };
    // Trapezoid: one pair of parallel sides.
    const dir = (i: number) => sub(points[(i + 1) % 4], points[i]);
    const parallel = (i: number, j: number) => {
      const a = dir(i);
      const b = dir(j);
      const cosine = Math.abs(dot(a, b)) / (Math.hypot(...a) * Math.hypot(...b));
      return cosine > 1 - 1e-9;
    };
    if (parallel(0, 2) || parallel(1, 3)) return { sides: 4, variant: "trapezoid" };
    return { sides: 4, variant: "quadrilateral" };
  }
  return { sides: n, variant: allSides && allAngles ? "regular" : "irregular" };
}

/** Rounds to 0.1° for display. */
export const roundAngle = (deg: number) => Math.round(deg * 10) / 10;

