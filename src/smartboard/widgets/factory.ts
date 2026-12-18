import { uid } from "../board/store";
import type { Equation, GraphWidget, Param, SolidWidget } from "../board/types";
import { ParseError, parseEquation } from "../math/parse";
import { makeSolid, type SolidId } from "../geometry/polyhedron";

export const CURVE_COLORS = ["#ff5d5d", "#4da3ff", "#5fd38a", "#ffd24d", "#c792ea", "#ff9f43"];

/** Checks a formula; returns an error code instead of throwing so the UI can show a message. */
export function checkEquation(source: string): "ok" | ParseError["code"] {
  try {
    parseEquation(source);
    return "ok";
  } catch (e) {
    return e instanceof ParseError ? e.code : "syntax";
  }
}

/** Free parameters of all equations; each gets a slider with a sensible default range. */
export function detectParams(sources: string[], existing: Record<string, Param> = {}): Record<string, Param> {
  const out: Record<string, Param> = {};
  for (const src of sources) {
    try {
      for (const name of parseEquation(src).params) out[name] = existing[name] ?? { value: 1, min: -5, max: 5 };
    } catch {
      /* invalid formulas have no parameters */
    }
  }
  return out;
}

export function makeGraph(sources: string[], at: { x: number; y: number }, size = { w: 520, h: 380 }): GraphWidget {
  const equations: Equation[] = sources.map((source, i) => ({ id: uid(), source, color: CURVE_COLORS[i % CURVE_COLORS.length], visible: true }));
  return {
    id: uid(), type: "graph", x: at.x, y: at.y, w: size.w, h: size.h,
    equations, params: detectParams(sources), view: { cx: 0, cy: 0, scale: 40 },
  };
}

export function makeSolidWidget(solid: SolidId, at: { x: number; y: number }, size = { w: 480, h: 420 }): SolidWidget {
  return {
    id: uid(), type: "solid", x: at.x, y: at.y, w: size.w, h: size.h, solid,
    quat: [0, 0, 0, 1], cam: [-0.7, 1.15], plane: null, labels: true, hiddenEdges: true, edge: 4,
  };
}

export { makeSolid };
