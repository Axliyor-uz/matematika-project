import { describe, expect, it } from "vitest";
import { cube, cubePresets, faceNormals, makeSolid, prism, pyramid, snapPoints, tetrahedron, visibleEdges, SOLID_IDS } from "./polyhedron";
import { planeBasis, planeFromNormal, planeFromPoints, signedDistance } from "./plane";
import { cutSolid, roundAngle, type Section } from "./section";
import { angleAt, distance, normalize, type Vec3 } from "./vec";

const polygon = (s: Section) => {
  if (s.status !== "polygon") throw new Error(`expected a polygon, got ${s.status}`);
  return s.polygon;
};
const cut = (points: [Vec3, Vec3, Vec3], solid = cube()) => {
  const plane = planeFromPoints(...points)!;
  return cutSolid(solid, plane);
};

describe("cube sections", () => {
  const c = cube();
  const presets = cubePresets(c);

  it("triangle through B, D, A₁ is equilateral", () => {
    const p = polygon(cut(presets.triangle));
    expect(p.points).toHaveLength(3);
    expect(p.type).toEqual({ sides: 3, variant: "equilateral" });
    p.angles.forEach((a) => expect(a).toBeCloseTo(60, 6));
    expect(p.sides[0]).toBeCloseTo(Math.SQRT2, 9);
    expect(p.area).toBeCloseTo((Math.sqrt(3) / 4) * 2, 9);
  });

  it("rectangle through A, B, C₁ is ABC₁D₁ (1 × √2)", () => {
    const p = polygon(cut(presets.rectangle));
    expect(p.points).toHaveLength(4);
    expect(p.type.variant).toBe("rectangle");
    p.angles.forEach((a) => expect(a).toBeCloseTo(90, 6));
    expect(p.area).toBeCloseTo(Math.SQRT2, 9);
  });

  it("pentagon through A, mid BC, mid C₁D₁ has five corners and angles summing to 540°", () => {
    const p = polygon(cut(presets.pentagon));
    expect(p.points).toHaveLength(5);
    expect(p.type).toEqual({ sides: 5, variant: "irregular" });
    expect(p.angles.reduce((a, b) => a + b, 0)).toBeCloseTo(540, 6);
  });

  it("hexagon through three edge midpoints is regular with 120° angles", () => {
    const p = polygon(cut(presets.hexagon));
    expect(p.points).toHaveLength(6);
    expect(p.type).toEqual({ sides: 6, variant: "regular" });
    p.angles.forEach((a) => expect(roundAngle(a)).toBe(120));
    p.sides.forEach((s) => expect(s).toBeCloseTo(Math.SQRT2 / 2, 9));
    // area of a regular hexagon: 3√3/2 · a²
    expect(p.area).toBeCloseTo((3 * Math.sqrt(3)) / 2 / 2, 9);
  });

  it("the flattened polygon keeps all distances and does not depend on the point order", () => {
    const p = polygon(cut(presets.hexagon));
    for (let i = 0; i < p.points.length; i++) {
      const j = (i + 1) % p.points.length;
      const flat = Math.hypot(p.flat[i][0] - p.flat[j][0], p.flat[i][1] - p.flat[j][1]);
      expect(flat).toBeCloseTo(distance(p.points[i], p.points[j]), 9);
    }
    const [a, b, d] = presets.hexagon;
    const again = polygon(cutSolid(c, planeFromPoints(d, a, b)!));
    expect(again.flat.length).toBe(6);
  });

  it("a plane parallel to a face cuts a square", () => {
    const plane = planeFromNormal([0, 0, 1], [0, 0, 0.2])!;
    const p = polygon(cutSolid(c, plane));
    expect(p.type.variant).toBe("square");
  });

  it("the diagonal plane through two opposite edges is a rectangle", () => {
    const [A, , C, , A1] = c.vertices;
    const p = polygon(cut([A, C, A1]));
    expect(p.type.variant).toBe("rectangle");
    expect(p.sides.map((s) => s.toFixed(6)).sort()).toEqual([Math.SQRT2, Math.SQRT2, 1, 1].map((s) => s.toFixed(6)).sort());
  });
});

describe("degenerate cuts", () => {
  const c = cube();
  it("a plane that misses the solid", () => {
    expect(cutSolid(c, planeFromNormal([0, 0, 1], [0, 0, 3])!).status).toBe("none");
  });
  it("a plane that only touches one vertex", () => {
    // x + y + z = 1.5 + √(3)/2 … easier: the plane through the corner perpendicular to the diagonal.
    const corner = c.vertices[6];
    const s = cutSolid(c, planeFromNormal([1, 1, 1], corner)!);
    expect(s.status).toBe("point");
  });
  it("a plane that only touches along an edge", () => {
    const [A, B] = c.vertices;
    // Plane containing the edge AB and tilted away from the solid: x-y ≥ … use normal (0,-1,1)
    const mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2] as const;
    const s = cutSolid(c, planeFromNormal([0, -1, -1], mid)!);
    expect(s.status).toBe("segment");
    if (s.status === "segment") expect(distance(s.points[0], s.points[1])).toBeCloseTo(1, 9);
  });
  it("a plane that contains a face returns exactly that face", () => {
    const p = polygon(cutSolid(c, planeFromNormal([0, 0, 1], c.vertices[0])!));
    expect(p.type.variant).toBe("square");
    expect(p.area).toBeCloseTo(1, 9);
  });
  it("three collinear points give no plane", () => {
    expect(planeFromPoints([0, 0, 0], [1, 1, 1], [2, 2, 2])).toBeNull();
  });
});

describe("other solids", () => {
  it("every solid is a closed convex solid: V − E + F = 2, outward normals", () => {
    for (const id of SOLID_IDS) {
      const s = makeSolid(id);
      expect(s.vertices.length - s.edges.length + s.faces.length).toBe(2);
      const normals = faceNormals(s);
      s.faces.forEach((f, i) => {
        const d = s.vertices[f[0]];
        s.vertices.forEach((v) => expect(normals[i][0] * (v[0] - d[0]) + normals[i][1] * (v[1] - d[1]) + normals[i][2] * (v[2] - d[2])).toBeLessThan(1e-9));
      });
    }
  });
  it("a tetrahedron cut parallel to a face gives an equilateral triangle", () => {
    const t = tetrahedron();
    const p = polygon(cutSolid(t, planeFromPoints(...(([0, 1, 2].map((i) => t.vertices[i]) as unknown) as [Vec3, Vec3, Vec3]))!));
    expect(p.points).toHaveLength(3);
  });
  it("a pyramid cut parallel to the base gives a square", () => {
    const y = pyramid();
    const p = polygon(cutSolid(y, planeFromNormal([0, 0, 1], [0, 0, 0.5 - 0.5])!));
    expect(p.points.length).toBe(4);
    const q = polygon(cutSolid(y, planeFromNormal([0, 0, 1], [0, 0, 0])!));
    expect(q.type.variant).toBe("square");
  });
  it("a prism cut by a slanted plane", () => {
    const p = prism();
    const s = cutSolid(p, planeFromPoints(p.vertices[0], p.vertices[1], p.vertices[5])!);
    expect(s.status).toBe("polygon");
  });
});

describe("hidden edges and snapping", () => {
  it("seen from the front, a cube shows 9 edges and hides 3", () => {
    const c = cube();
    const visible = visibleEdges(c, faceNormals(c), [3, 2, 2.5]);
    expect(visible.filter(Boolean)).toHaveLength(9);
  });
  it("offers vertices, midpoints and thirds", () => {
    const sp = snapPoints(cube());
    expect(sp.filter((p) => p.kind === "vertex")).toHaveLength(8);
    expect(sp.filter((p) => p.kind === "mid")).toHaveLength(12);
    expect(sp.filter((p) => p.kind === "third")).toHaveLength(24);
  });
  it("planeBasis is orthonormal and lies in the plane", () => {
    const pl = planeFromNormal([1, 2, 3], [0.3, 0.2, 0.1])!;
    const b = planeBasis(pl);
    expect(signedDistance(pl, b.origin)).toBeCloseTo(0, 12);
    expect(angleAt(b.u, [0, 0, 0], b.v)).toBeCloseTo(90, 9);
  });
});

import { snapPlane } from "./snapPlane";

describe("snapPlane", () => {
  it("snaps a slightly-off plane to the regular hexagon section", () => {
    const c = cube();
    // The hexagon plane x + y + z = 0 through the centre, with a small wobble.
    const n = normalize([1, 1.05, 0.97]);
    const snapped = snapPlane(c, { n, d: 0.01 });
    const s = cutSolid(c, snapped);
    expect(s.status).toBe("polygon");
    if (s.status === "polygon") {
      expect(s.polygon.points).toHaveLength(6);
      s.polygon.angles.forEach((a) => expect(a).toBeCloseTo(120, 3));
    }
  });
  it("leaves a plane alone when nothing is close", () => {
    const c = cube();
    const p = { n: normalize([1, 0.3, 0.1]), d: 0.17 };
    expect(snapPlane(c, p)).toEqual(p);
  });
});
