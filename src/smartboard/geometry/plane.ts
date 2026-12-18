import { cross, dot, length, normalize, scale, sub, type Vec3 } from "./vec";

/** The plane { p : n·p = d } with a unit normal n. */
export type Plane = { n: Vec3; d: number };

export function planeFromNormal(normal: Vec3, through: Vec3): Plane | null {
  const n = normalize(normal);
  if (length(n) === 0) return null;
  return { n, d: dot(n, through) };
}

/** The plane through three points, or null when they are (almost) on one line. */
export function planeFromPoints(a: Vec3, b: Vec3, c: Vec3, eps = 1e-9): Plane | null {
  const n = cross(sub(b, a), sub(c, a));
  // |n| is twice the triangle's area; scale-free check against the edge lengths.
  const scaleSq = Math.max(length(sub(b, a)) * length(sub(c, a)), 1e-30);
  if (length(n) / scaleSq < eps) return null;
  return planeFromNormal(n, a);
}

export const signedDistance = (plane: Plane, p: Vec3) => dot(plane.n, p) - plane.d;

/**
 * A fixed 2D coordinate system lying in the plane: origin = the point of the
 * plane nearest to (0,0,0), axes u and v. Deterministic for a given plane, so a
 * flattened copy of a section never jumps around between frames.
 */
export function planeBasis(plane: Plane) {
  const { n } = plane;
  // Pick the world axis least aligned with n, so the cross product is well conditioned.
  const ax = Math.abs(n[0]);
  const ay = Math.abs(n[1]);
  const az = Math.abs(n[2]);
  const helper: Vec3 = ax <= ay && ax <= az ? [1, 0, 0] : ay <= az ? [0, 1, 0] : [0, 0, 1];
  const u = normalize(cross(n, helper));
  const v = cross(n, u);
  return { origin: scale(n, plane.d), u, v };
}
