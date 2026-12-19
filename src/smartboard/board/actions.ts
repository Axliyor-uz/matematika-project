import { selectPage, uid, useBoard } from "./store";
import type { GraphWidget, InkPoint, Stroke } from "./types";
import { makeGraph, makeSolidWidget } from "../widgets/factory";
import type { SolidId } from "../geometry/polyhedron";
import { looksLikeCube } from "../recognition/cube";
import { cleanShape, recognizeShape } from "../recognition/shape";
import { strokeBounds, unionRects, type Rect } from "../ink/draw";
import { analyze } from "../math/analyze";
import { parseEquation } from "../math/parse";
import type { BoardDictionary } from "../i18n";
import { fill } from "../i18n/context";

/** Strokes the AI helper works on: the lasso selection, or everything on the page. */
export function targetStrokes(): Stroke[] {
  const st = useBoard.getState();
  const page = selectPage(st);
  return st.selection.strokes.length ? page.strokes.filter((s) => st.selection.strokes.includes(s.id)) : page.strokes;
}

export const boundsOf = (strokes: Stroke[]): Rect | null => unionRects(strokes.map(strokeBounds));

/** Centre of the visible board, in world coordinates (where new things appear when there is no ink). */
export function viewCentre(width: number, height: number) {
  const v = selectPage(useBoard.getState()).view;
  return { x: (width / 2 - v.x) / v.k, y: (height / 2 - v.y) / v.k };
}

/** Centres a new widget on `centre`, nudged down-right for each widget already on the page so they do not hide each other. */
function cascade(centre: { x: number; y: number }, size: { w: number; h: number }) {
  const n = selectPage(useBoard.getState()).widgets.length % 6;
  return { x: centre.x - size.w / 2 + n * 36, y: centre.y - size.h / 2 + n * 36 };
}

/** Replaces handwriting with a graph widget at the same spot. */
export function plotEquations(sources: string[], strokes: Stroke[], fallback: { x: number; y: number }) {
  const box = boundsOf(strokes);
  const size = { w: 520, h: 380 };
  const at = box ? { x: box.x, y: box.y } : cascade(fallback, size);
  const w = makeGraph(sources, at, size);
  useBoard.getState().addWidget(w, strokes.map((s) => s.id));
  return w;
}

export function placeSolid(solid: SolidId, strokes: Stroke[], fallback: { x: number; y: number }) {
  const box = boundsOf(strokes);
  const size = { w: Math.max(700, box?.w ?? 0), h: Math.max(520, box?.h ?? 0) };
  const at = box ? { x: box.x, y: box.y } : cascade(fallback, size);
  const w = makeSolidWidget(solid, at, size);
  useBoard.getState().addWidget(w, strokes.map((s) => s.id));
  return w;
}

/** "Make 3D": a cube sketch becomes a cube; anything else returns false so the caller can ask which solid. */
export function makeSolidFromSketch(strokes: Stroke[], fallback: { x: number; y: number }): boolean {
  if (!strokes.length || !looksLikeCube(strokes)) return false;
  placeSolid("cube", strokes, fallback);
  return true;
}

/** "Clean up shape": straightens lines, rounds circles, squares up rectangles and triangles. Returns how many were fixed. */
export function cleanUpShapes(strokes: Stroke[]): number {
  const remove: string[] = [];
  const add: Stroke[] = [];
  for (const s of strokes) {
    const pts = s.points.map(([x, y]) => ({ x, y }));
    const match = recognizeShape(pts);
    if (!match) continue;
    remove.push(s.id);
    add.push({ ...s, id: uid(), points: cleanShape(match.name, pts).map((p): InkPoint => [p.x, p.y, 0.5]) });
  }
  if (add.length) useBoard.getState().replaceStrokes(remove, add);
  return add.length;
}

/** Graph widgets the AI should talk about: selected ones, else all on the page. */
export function targetGraphs(): GraphWidget[] {
  const st = useBoard.getState();
  const page = selectPage(st);
  const graphs = page.widgets.filter((w): w is GraphWidget => w.type === "graph");
  const picked = graphs.filter((g) => st.selection.widgets.includes(g.id));
  return picked.length ? picked : graphs;
}

const r2 = (v: number) => Math.round(v * 100) / 100;

/**
 * Explanation that needs no AI: roots, extrema and crossings found numerically, plus a hint
 * about the sliders. Used when the server has no LLM key (or the call fails).
 */
export function explainLocally(graphs: GraphWidget[], t: BoardDictionary): string {
  const lines: string[] = [];
  const all: { source: string; f: (x: number) => number }[] = [];
  for (const g of graphs) {
    const values = Object.fromEntries(Object.entries(g.params).map(([n, p]) => [n, p.value]));
    for (const e of g.equations) {
      try {
        const fn = parseEquation(e.source);
        if (fn.relation === "=") all.push({ source: e.source, f: (x) => fn.evaluate(x, values) });
      } catch {
        /* skip unreadable formulas */
      }
    }
  }
  const pts = (m: { x: number; y: number }[]) => (m.length ? m.map((p) => `(${r2(p.x)}; ${r2(p.y)})`).join(", ") : t.explain.none);
  const marks = analyze(all.map((a) => ({ f: a.f })), -12, 12);
  all.forEach((a, i) => {
    const roots = marks[i].filter((m) => m.kind === "root");
    lines.push(`${a.source}`);
    lines.push(`  ${t.explain.roots}: ${roots.length ? roots.map((m) => r2(m.x)).join(", ") : t.explain.none}`);
    const mins = marks[i].filter((m) => m.kind === "min");
    const maxs = marks[i].filter((m) => m.kind === "max");
    if (mins.length) lines.push(`  ${t.explain.min}: ${pts(mins.slice(0, 3))}`);
    if (maxs.length) lines.push(`  ${t.explain.max}: ${pts(maxs.slice(0, 3))}`);
  });
  const cross = marks[marks.length - 1] ?? [];
  if (all.length > 1 && cross.length) lines.push(`${t.explain.cross}: ${pts(cross.slice(0, 4))}`);
  const names = [...new Set(graphs.flatMap((g) => Object.keys(g.params)))];
  if (names.length) lines.push(fill(t.explain.params, { names: names.join(", ") }));
  return lines.join("\n");
}

/** Zooms and pans so that everything on the page is visible (never zooms in past 100%). */
export function fitContent(width: number, height: number, reserveRight = 0) {
  const st = useBoard.getState();
  const page = selectPage(st);
  const box = unionRects([
    ...page.strokes.map(strokeBounds),
    ...page.widgets.map((w) => ({ x: w.x, y: w.y - 36, w: w.w, h: w.h + 36 })),
  ]);
  if (!box) return st.setView({ x: 0, y: 0, k: 1 });
  const availW = width - reserveRight - 160, availH = height - 140;
  const k = Math.min(1, Math.max(0.2, Math.min(availW / box.w, availH / box.h)));
  st.setView({
    k,
    x: 90 + (availW - box.w * k) / 2 - box.x * k,
    y: 70 + (availH - box.h * k) / 2 - box.y * k,
  });
}
