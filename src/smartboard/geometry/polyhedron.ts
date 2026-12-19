import { centroid, cross, dot, lerp, normalize, sub, type Vec3 } from "./vec";

/** A convex polyhedron: labelled vertices, faces as vertex-index loops, derived edges. */
export type Polyhedron = {
  id: SolidId;
  vertices: Vec3[];
  /** Textbook labels: A, B, C, D, A₁ … */
  labels: string[];
  faces: number[][];
  edges: [number, number][];
};

export const SOLID_IDS = ["cube", "cuboid", "tetrahedron", "pyramid", "prism"] as const;
export type SolidId = (typeof SOLID_IDS)[number];


function edgesOf(faces: number[][]): [number, number][] {
  const seen = new Set<string>();
  const out: [number, number][] = [];
  for (const f of faces)
    f.forEach((a, i) => {
      const b = f[(i + 1) % f.length];
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (!seen.has(key)) {
        seen.add(key);
        out.push([Math.min(a, b), Math.max(a, b)]);
      }
    });
  return out;
}

/** Moves the solid so that its bounding box is centred on the origin (good rotation pivot). */
function centred(id: SolidId, vertices: Vec3[], labels: string[], faces: number[][]): Polyhedron {
  const lo = [0, 1, 2].map((k) => Math.min(...vertices.map((v) => v[k])));
  const hi = [0, 1, 2].map((k) => Math.max(...vertices.map((v) => v[k])));
  const mid: Vec3 = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
  return { id, vertices: vertices.map((v) => sub(v, mid)), labels, faces, edges: edgesOf(faces) };
}

/** Box with base ABCD (z = 0) and top A₁B₁C₁D₁ (z = height), as drawn in school textbooks. */
export function box(a: number, b: number, h: number, id: SolidId = "cuboid"): Polyhedron {
  const base: Vec3[] = [[0, 0, 0], [a, 0, 0], [a, b, 0], [0, b, 0]];
  const vertices = [...base, ...base.map((p): Vec3 => [p[0], p[1], h])];
  const labels = ["A", "B", "C", "D", "A₁", "B₁", "C₁", "D₁"];
  const faces = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
  return centred(id, vertices, labels, faces);
}

export const cube = (side = 1) => box(side, side, side, "cube");

export function tetrahedron(): Polyhedron {
  // Regular tetrahedron inscribed in a cube: alternate cube corners.
  const vertices: Vec3[] = [[0, 0, 0], [1, 1, 0], [1, 0, 1], [0, 1, 1]];
  return centred("tetrahedron", vertices, ["A", "B", "C", "D"], [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]]);
}

/** Square pyramid SABCD. */
export function pyramid(): Polyhedron {
  const vertices: Vec3[] = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0.5, 0.5, 1]];
  return centred("pyramid", vertices, ["A", "B", "C", "D", "S"], [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]);
}

/** Right triangular prism ABCA₁B₁C₁. */
export function prism(): Polyhedron {
  const base: Vec3[] = [[0, 0, 0], [1, 0, 0], [0.5, 0.866, 0]];
  const vertices = [...base, ...base.map((p): Vec3 => [p[0], p[1], 1])];
  const faces = [[0, 1, 2], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]];
  return centred("prism", vertices, ["A", "B", "C", "A₁", "B₁", "C₁"], faces);
}

export function makeSolid(id: SolidId): Polyhedron {
  switch (id) {
    case "cube": return cube();
    case "cuboid": return box(1.6, 1, 1.2);
    case "tetrahedron": return tetrahedron();
    case "pyramid": return pyramid();
    case "prism": return prism();
  }
}

/** Outward unit normal of every face (orientation fixed by the solid's centre). */
export function faceNormals(p: Polyhedron): Vec3[] {
  const c = centroid(p.vertices);
  return p.faces.map((f) => {
    const [a, b, d] = [p.vertices[f[0]], p.vertices[f[1]], p.vertices[f[2]]];
    const n = normalize(cross(sub(b, a), sub(d, a)));
    return dot(n, sub(centroid(f.map((i) => p.vertices[i])), c)) < 0 ? ([-n[0], -n[1], -n[2]] as Vec3) : n;
  });
}

/**
 * Is an edge visible from `eye`? On a convex solid an edge is seen exactly when
 * at least one of the two faces that share it faces the viewer; otherwise it is
 * hidden behind the solid and is drawn dashed.
 */
export function visibleEdges(p: Polyhedron, normals: Vec3[], eye: Vec3): boolean[] {
  const facing = p.faces.map((f, i) => dot(normals[i], sub(eye, p.vertices[f[0]])) > 1e-9);
  return p.edges.map(([a, b]) =>
    p.faces.some((f, i) => facing[i] && f.includes(a) && f.includes(b)),
  );
}

/** A point on the solid's surface that the user may pick: a vertex, a midpoint or a third of an edge. */
export type SnapPoint = { position: Vec3; kind: "vertex" | "mid" | "third"; label: string };

/** Textbook helpers: every vertex, every edge midpoint and both thirds of every edge. */
export function snapPoints(p: Polyhedron): SnapPoint[] {
  const out: SnapPoint[] = p.vertices.map((position, i) => ({ position, kind: "vertex", label: p.labels[i] }));
  for (const [a, b] of p.edges) {
    const name = `${p.labels[a]}${p.labels[b]}`;
    out.push({ position: lerp(p.vertices[a], p.vertices[b], 1 / 2), kind: "mid", label: `${name} · 1/2` });
    out.push({ position: lerp(p.vertices[a], p.vertices[b], 1 / 3), kind: "third", label: `${name} · 1/3` });
    out.push({ position: lerp(p.vertices[a], p.vertices[b], 2 / 3), kind: "third", label: `${name} · 2/3` });
  }
  return out;
}


export type CubePreset = "triangle" | "rectangle" | "pentagon" | "hexagon";

/**
 * Textbook cutting planes of the cube, each given by three points
 * (vertices or edge midpoints), in the cube's own coordinates:
 *  triangle  – B, D, A₁                  (equilateral)
 *  rectangle – A, B, C₁                  (the section AB C₁D₁)
 *  pentagon  – A, mid BC, mid C₁D₁
 *  hexagon   – mid BC, mid DD₁, mid A₁B₁ (regular, angles 120°)
 */
export function cubePresets(p: Polyhedron): Record<CubePreset, [Vec3, Vec3, Vec3]> {
  const v = p.vertices;
  const [A, B, C, D, A1, B1, C1, D1] = v;
  const mid = (a: Vec3, b: Vec3) => lerp(a, b, 0.5);
  return {
    triangle: [B, D, A1],
    rectangle: [A, B, C1],
    pentagon: [A, mid(B, C), mid(C1, D1)],
    hexagon: [mid(B, C), mid(D, D1), mid(A1, B1)],
  };
}
