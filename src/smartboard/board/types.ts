import type { SolidId } from "../geometry/polyhedron";
import type { Vec3 } from "../geometry/vec";

/**
 * Board data model. Everything here is plain JSON so a board can be saved to
 * localStorage, sent to the server and shared as a read-only link.
 * Bump BOARD_VERSION (and add a step in `migrate`) when the shape changes.
 */
export const BOARD_VERSION = 1;

/** [x, y, pressure] in world coordinates. */
export type InkPoint = [number, number, number];

export type Stroke = {
  id: string;
  points: InkPoint[];
  /** "ink" follows the theme (white on the chalkboard, dark on paper); anything else is a CSS colour. */
  color: string;
  width: number;
  kind: "pen" | "highlighter";
  /** Only strokes written by the seeded demo carry this: the text the demo recognizer should "read". */
  hint?: string;
};

export type Equation = { id: string; source: string; color: string; visible: boolean };
export type Param = { value: number; min: number; max: number };

type WidgetBase = { id: string; x: number; y: number; w: number; h: number };

export type GraphWidget = WidgetBase & {
  type: "graph";
  equations: Equation[];
  params: Record<string, Param>;
  /** Centre of the visible area (math coordinates) and zoom in pixels per unit. */
  view: { cx: number; cy: number; scale: number };
};

export type SolidWidget = WidgetBase & {
  type: "solid";
  solid: SolidId;
  /** Orientation of the solid (unit quaternion x, y, z, w). */
  quat: [number, number, number, number];
  /** Camera angles (azimuth, polar) in radians. */
  cam: [number, number];
  /** Cutting plane in the solid's own coordinates: a point on it and its unit normal. */
  plane: { p: Vec3; n: Vec3 } | null;
  labels: boolean;
  hiddenEdges: boolean;
  /** Edge length in the unit shown to the student (a = 4). */
  edge: number;
};

export type TextWidget = WidgetBase & { type: "text"; text: string; size: number; color: string };

export type Widget = GraphWidget | SolidWidget | TextWidget;

export type View = { x: number; y: number; k: number };

export type Page = { id: string; strokes: Stroke[]; widgets: Widget[]; view: View };

/** Something kept in the side panel to bring back later. */
export type Pin = { id: string; label: string; kind: "graph" | "solid" | "note"; widgets: Widget[]; strokes: Stroke[] };

export type Theme = "dark" | "light";

export type Board = {
  version: typeof BOARD_VERSION;
  theme: Theme;
  pages: Page[];
  activePage: string;
  pins: Pin[];
};

export type Tool = "select" | "pen" | "highlighter" | "eraser" | "lasso" | "text" | "pan";
export type EraserMode = "stroke" | "partial";

export type Selection = { strokes: string[]; widgets: string[] };

export const PALETTE = ["ink", "#ff6b6b", "#4da3ff", "#ffd24d", "#5fd38a", "#c792ea"] as const;

/** Resolves the theme-aware "ink" colour. */
export const resolveColor = (color: string, theme: Theme) =>
  color === "ink" ? (theme === "dark" ? "#f4f1e8" : "#1d2433") : color;

/** Upgrades older saved boards to the current shape. Unknown or broken data returns null. */
export function migrate(raw: unknown): Board | null {
  if (!raw || typeof raw !== "object") return null;
  const b = raw as Partial<Board>;
  if (b.version !== BOARD_VERSION || !Array.isArray(b.pages) || b.pages.length === 0) return null;
  return {
    version: BOARD_VERSION,
    theme: b.theme === "light" ? "light" : "dark",
    pages: b.pages,
    activePage: b.pages.some((p) => p.id === b.activePage) ? (b.activePage as string) : b.pages[0].id,
    pins: Array.isArray(b.pins) ? b.pins : [],
  };
}
