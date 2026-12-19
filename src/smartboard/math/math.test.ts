import { describe, expect, it } from "vitest";
import { normalizeExpression } from "./normalize";
import { parseEquation, ParseError, splitEquations } from "./parse";
import { sampleCurve } from "./sample";
import { analyze, findRoots } from "./analyze";

const f = (src: string, params: Record<string, number> = {}) => {
  const p = parseEquation(src);
  return (x: number) => p.evaluate(x, params);
};

describe("normalize", () => {
  it.each([
    ["y = A \\sin x + B", "y=A*sin(x)+B"],
    ["y = x² − 3", "y=x^(2)-3"],
    ["\\frac{1}{x}", "((1)/(x))"],
    ["x(x+1)", "x*(x+1)"],
    ["sin 2x", "sin(2*x)"],
    ["sin x cos x", "sin(x)*cos(x)"],
    ["sin^2 x", "(sin(x))^(2)"],
    ["|x-1|", "abs(x-1)"],
    ["\\log_2 x", "log(x,2)"],
    ["\\sqrt[3]{x}", "nthRoot((x),(3))"],
  ])("%s", (input, out) => expect(normalizeExpression(input)).toBe(out));
});

describe("parseEquation", () => {
  it("parses the demo equations", () => {
    const a = parseEquation("y = x² − 3");
    expect(a.params).toEqual([]);
    expect(a.evaluate(2, {})).toBe(1);
    const b = parseEquation("y = A sin x + B");
    expect(b.params).toEqual(["A", "B"]);
    expect(b.evaluate(Math.PI / 2, { A: 2, B: 1 })).toBeCloseTo(3, 12);
  });
  it("detects parameters but not x, y, pi, e or function names", () => {
    expect(parseEquation("y = a(x-h)^2 + k").params).toEqual(["a", "h", "k"]);
    expect(parseEquation("y = e^x + pi").params).toEqual([]);
    expect(parseEquation("f(x) = c·ln x + sqrt(x)").params).toEqual(["c"]);
    expect(parseEquation("y = A sin(2x)").params).toEqual(["A"]);
  });
  it("handles implicit multiplication such as 2x and x(x+1)", () => {
    expect(f("y = 3x^2 + 2x - 1")(2)).toBe(15);
    expect(f("y = x(x+1)")(3)).toBe(12);
  });
  it("supports rational, trig, exp, log, sqrt, abs", () => {
    expect(f("y = 1/x")(4)).toBe(0.25);
    expect(f("y = tan x")(Math.PI / 4)).toBeCloseTo(1, 12);
    expect(f("y = e^{-x^2}")(0)).toBe(1);
    expect(f("y = \\ln x")(Math.E)).toBeCloseTo(1, 12);
    expect(f("y = \\log x")(100)).toBeCloseTo(2, 12);
    expect(f("y = \\sqrt{x}")(9)).toBe(3);
    expect(f("y = |x|")(-5)).toBe(5);
    expect(f("y = \\frac{x^2-1}{x+1}")(3)).toBe(2);
  });
  it("supports piecewise definitions", () => {
    const g = f("\\begin{cases} -x, & x < 0 \\\\ x^2, & x \\ge 0 \\end{cases}");
    expect(g(-3)).toBe(3);
    expect(g(3)).toBe(9);
    expect(f("y = x < 0 ? -x : x^2")(-2)).toBe(2);
  });
  it("understands inequalities in either direction", () => {
    expect(parseEquation("y > x^2 - 1").relation).toBe(">");
    expect(parseEquation("x^2 >= y").relation).toBe("<=");
    expect(parseEquation("f(x) ≤ 2x").relation).toBe("<=");
  });
  it("splits several lines", () => {
    expect(splitEquations("y = x^2 - 3 \\\\ y = A\\sin x + B")).toEqual(["y = x^2 - 3", "y = A\\sin x + B"]);
  });
  it("rejects anything that is not plain math — no code execution", () => {
    for (const bad of ["y = import('fs')", "y = evaluate('1')", "y = a = 3", "y = [1,2,3]", "y = x.y", "y = {a: 1}", "y = parse('1')"]) {
      expect(() => parseEquation(bad), bad).toThrow();
    }
  });
  it("reports errors with a code", () => {
    expect(() => parseEquation("   ")).toThrow(ParseError);
    expect(() => parseEquation("x^2 + y^2 = 4")).toThrow(/y/);
    expect(() => parseEquation("y = (x +")).toThrow(ParseError);
  });
});

const view = { x0: -10, x1: 10, y0: -10, y1: 10, width: 800 };

describe("sampling", () => {
  it("cuts 1/x at the asymptote (two branches, no line across x = 0)", () => {
    const pieces = sampleCurve((x) => 1 / x, view);
    expect(pieces.length).toBeGreaterThanOrEqual(2);
    for (const p of pieces) {
      const xs = p.map((q) => q.x);
      expect(xs.every((x) => x < 0) || xs.every((x) => x > 0)).toBe(true);
    }
  });
  it("cuts tan x at every pole in view", () => {
    const pieces = sampleCurve(Math.tan, view);
    // poles at ±π/2, ±3π/2, ±5π/2 → 7 branches in [-10, 10]
    expect(pieces.length).toBe(7);
    for (const p of pieces) for (let i = 1; i < p.length; i++) expect(p[i].y).toBeGreaterThan(p[i - 1].y); // tan is increasing on each branch
  });
  it("keeps a steep but continuous line in one piece", () => {
    expect(sampleCurve((x) => 1000 * x, view)).toHaveLength(1);
  });
  it("splits piecewise jumps and skips where sqrt is undefined", () => {
    expect(sampleCurve((x) => (x < 0 ? -3 : 4), view)).toHaveLength(2);
    const roots = sampleCurve(Math.sqrt, view);
    expect(roots).toHaveLength(1);
    expect(roots[0][0].x).toBeGreaterThanOrEqual(0);
  });
  it("samples about one point per 1.5 px", () => {
    const [piece] = sampleCurve((x) => x, view);
    expect(piece.length).toBeGreaterThan(500);
  });
});

describe("analysis", () => {
  it("finds the roots and the minimum of y = x² − 3", () => {
    const g = f("y = x^2 - 3");
    const [marks] = analyze([{ f: g }], -10, 10);
    const roots = marks.filter((m) => m.kind === "root").map((m) => m.x).sort((a, b) => a - b);
    expect(roots[0]).toBeCloseTo(-Math.sqrt(3), 6);
    expect(roots[1]).toBeCloseTo(Math.sqrt(3), 6);
    const min = marks.find((m) => m.kind === "min")!;
    expect(min.x).toBeCloseTo(0, 4);
    expect(min.y).toBeCloseTo(-3, 6);
  });
  it("finds intersections between two curves", () => {
    const all = analyze([{ f: f("y = x^2 - 3") }, { f: f("y = x - 1") }], -10, 10);
    const cross = all[all.length - 1].map((m) => m.x).sort((a, b) => a - b);
    expect(cross[0]).toBeCloseTo(-1, 6);
    expect(cross[1]).toBeCloseTo(2, 6);
  });
  it("does not report the pole of 1/x as a root", () => {
    expect(findRoots((x) => 1 / x, -5, 5)).toHaveLength(0);
  });
});
