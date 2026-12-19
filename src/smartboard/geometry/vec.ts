/** Tiny 3D vector helpers. Pure functions on readonly tuples — no classes, no React. */
export type Vec3 = readonly [number, number, number];

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const length = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
export const distance = (a: Vec3, b: Vec3) => length(sub(a, b));
export const normalize = (a: Vec3): Vec3 => {
  const l = length(a);
  return l < 1e-15 ? [0, 0, 0] : scale(a, 1 / l);
};
export const lerp = (a: Vec3, b: Vec3, t: number): Vec3 => add(scale(a, 1 - t), scale(b, t));
export const centroid = (points: readonly Vec3[]): Vec3 =>
  scale(points.reduce<Vec3>((s, p) => add(s, p), [0, 0, 0]), 1 / points.length);

export const toDegrees = (rad: number) => (rad * 180) / Math.PI;

/** Angle at `b` between the rays b→a and b→c, in degrees (0–180). */
export function angleAt(a: Vec3, b: Vec3, c: Vec3) {
  const u = normalize(sub(a, b));
  const v = normalize(sub(c, b));
  return toDegrees(Math.acos(Math.max(-1, Math.min(1, dot(u, v)))));
}
