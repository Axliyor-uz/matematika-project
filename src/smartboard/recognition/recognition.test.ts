import { describe, expect, it } from "vitest";
import type { Stroke } from "../board/types";
import { looksLikeCube } from "./cube";
import { groupIntoLines } from "./lines";
import { cleanShape, recognizeShape, type P } from "./shape";

/** Deterministic wobble so the "hand-drawn" input is not perfect. */
const jitter = (i: number, amp = 1.5) => Math.sin(i * 12.9898) * amp;
const line = (a: P, b: P, n = 24): P[] => Array.from({ length: n + 1 }, (_, i) => ({ x: a.x + ((b.x - a.x) * i) / n + jitter(i), y: a.y + ((b.y - a.y) * i) / n + jitter(i + 7) }));
const stroke = (pts: P[], id = "s"): Stroke => ({ id, points: pts.map((p) => [p.x, p.y, 0.5]), color: "ink", width: 3, kind: "pen" });
const poly = (corners: P[]): P[] => corners.flatMap((c, i) => line(c, corners[(i + 1) % corners.length], 20));

describe("recognizeShape ($1)", () => {
  it("recognizes a wobbly circle", () => {
    const pts = Array.from({ length: 80 }, (_, i) => ({ x: 100 + 60 * Math.cos((i / 76) * Math.PI * 2) + jitter(i), y: 100 + 60 * Math.sin((i / 76) * Math.PI * 2) + jitter(i + 3) }));
    expect(recognizeShape(pts)?.name).toBe("circle");
  });
  it("recognizes a triangle and a rectangle", () => {
    expect(recognizeShape(poly([{ x: 100, y: 20 }, { x: 180, y: 150 }, { x: 20, y: 150 }]))?.name).toBe("triangle");
    expect(recognizeShape(poly([{ x: 20, y: 20 }, { x: 200, y: 20 }, { x: 200, y: 120 }, { x: 20, y: 120 }]))?.name).toBe("rectangle");
  });
  it("recognizes a straight line and ignores a scribble", () => {
    expect(recognizeShape(line({ x: 0, y: 0 }, { x: 200, y: 30 }))?.name).toBe("line");
    const scribble = Array.from({ length: 60 }, (_, i) => ({ x: i * 4, y: 50 + 70 * Math.sin(i * 0.9) * Math.cos(i * 0.31) }));
    expect(recognizeShape(scribble)).toBeNull();
  });
  it("cleans a rectangle into an exact one", () => {
    const clean = cleanShape("rectangle", poly([{ x: 20, y: 20 }, { x: 200, y: 22 }, { x: 198, y: 120 }, { x: 21, y: 118 }]));
    const xs = clean.map((p) => p.x);
    expect(Math.abs(Math.min(...xs) - 20)).toBeLessThan(3);
    expect(clean[0]).toEqual(clean[clean.length - 1]);
  });
});

/** A cube drawn the textbook way: front square, back square shifted up-right, four connectors. */
function cubeSketch(): Stroke[] {
  const f = [{ x: 0, y: 60 }, { x: 100, y: 60 }, { x: 100, y: 160 }, { x: 0, y: 160 }];
  const off = { x: 50, y: -40 };
  const b = f.map((p) => ({ x: p.x + off.x, y: p.y + off.y }));
  return [stroke(poly(f), "f"), stroke(poly(b), "b"), ...f.map((p, i) => stroke(line(p, b[i]), `c${i}`))];
}

describe("looksLikeCube", () => {
  it("accepts a cube sketch", () => expect(looksLikeCube(cubeSketch())).toBe(true));
  it("rejects a plain square", () => expect(looksLikeCube([stroke(poly([{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }]))])).toBe(false));
  it("rejects a few unrelated scribbles", () => {
    expect(looksLikeCube([stroke(line({ x: 0, y: 0 }, { x: 200, y: 10 })), stroke(line({ x: 0, y: 50 }, { x: 190, y: 55 }))])).toBe(false);
  });
});

describe("groupIntoLines", () => {
  it("separates two lines of writing and orders strokes left to right", () => {
    const at = (x: number, y: number, id: string) => stroke(line({ x, y }, { x: x + 20, y: y + 10 }, 6), id);
    const lines = groupIntoLines([at(100, 200, "d"), at(0, 0, "a"), at(40, 2, "b"), at(60, 200, "c")]);
    expect(lines.map((l) => l.map((s) => s.id))).toEqual([["a", "b"], ["c", "d"]]);
  });
  it("keeps the two flat bars of an equals sign on the same line as the letters", () => {
    const tall = (x: number, id: string) => stroke([{ x, y: 100 }, { x: x + 8, y: 140 }, { x: x + 9, y: 141 }], id);
    const bar = (x: number, y: number, id: string) => stroke([{ x, y }, { x: x + 30, y }], id);
    const lines = groupIntoLines([tall(0, "y"), bar(40, 112, "eq1"), bar(40, 128, "eq2"), tall(90, "x")]);
    expect(lines).toHaveLength(1);
  });
});

import { densify, eraseFrom, touchesCircle } from "../ink/draw";

describe("eraser", () => {
  const sparse = stroke([{ x: 0, y: 0 }, { x: 100, y: 0 }]); // two points only, 100 apart
  it("touches a stroke between its points", () => expect(touchesCircle(sparse, 50, 5, 14)).toBe(true));
  it("misses a stroke that is far away", () => expect(touchesCircle(sparse, 50, 60, 14)).toBe(false));
  it("densify keeps the ends and limits the gaps", () => {
    const d = densify(sparse.points, 3);
    expect(d[0]).toEqual(sparse.points[0]);
    expect(d[d.length - 1]).toEqual(sparse.points[1]);
    for (let i = 1; i < d.length; i++) expect(Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1])).toBeLessThanOrEqual(3.01);
  });
  it("partial erase cuts a sparse stroke in two", () => {
    let n = 0;
    const pieces = eraseFrom(sparse, 50, 0, 10, () => `n${n++}`)!;
    expect(pieces).toHaveLength(2);
    expect(Math.max(...pieces[0].points.map((p) => p[0]))).toBeLessThan(45);
    expect(Math.min(...pieces[1].points.map((p) => p[0]))).toBeGreaterThan(55);
  });
});
