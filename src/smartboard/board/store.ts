import { create } from "zustand";
import {
  BOARD_VERSION, migrate, PALETTE,
  type Board, type EraserMode, type Page, type Pin, type Selection, type Stroke, type Theme, type Tool, type View, type Widget,
} from "./types";

/** Short random id. Only call from event handlers / effects (never while rendering). */
/**
 * `crypto.randomUUID` only exists in secure contexts (https / localhost), so opening the dev server
 * from a phone at http://192.168.x.x would crash drawing. `getRandomValues` works everywhere.
 */
export const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, "0")).join("");

const HISTORY_LIMIT = 100;
const emptyView = (): View => ({ x: 0, y: 0, k: 1 });
export const newPage = (): Page => ({ id: uid(), strokes: [], widgets: [], view: emptyView() });

type State = {
  pages: Page[];
  activePage: string;
  theme: Theme;
  pins: Pin[];
  tool: Tool;
  eraserMode: EraserMode;
  color: string;
  width: number;
  selection: Selection;
  panelOpen: boolean;
  /** Read-only shared boards cannot be edited. */
  readOnly: boolean;
  /** False until the saved board has been loaded on the client (avoids a hydration flash). */
  hydrated: boolean;
  past: Page[][];
  future: Page[][];

  // --- tools / chrome
  setTool: (tool: Tool) => void;
  setEraserMode: (m: EraserMode) => void;
  setColor: (c: string) => void;
  setWidth: (w: number) => void;
  setTheme: (t: Theme) => void;
  setPanelOpen: (open: boolean) => void;
  setSelection: (s: Selection) => void;
  setView: (v: View) => void;

  // --- content edits (each one is a single undo step)
  addStroke: (s: Stroke) => void;
  replaceStrokes: (remove: string[], add: Stroke[]) => void;
  removeSelection: () => void;
  addWidget: (w: Widget, removeStrokeIds?: string[]) => void;
  removeWidgets: (ids: string[]) => void;

  // --- live edits (no history entry per call; call `checkpoint` once when the gesture starts)
  checkpoint: () => void;
  updateWidget: (id: string, patch: Partial<Widget>) => void;
  /** Replaces the active page's strokes without a history entry (eraser drags). */
  setStrokesLive: (strokes: Stroke[]) => void;
  moveSelection: (dx: number, dy: number) => void;
  scaleSelection: (factor: number, ox: number, oy: number) => void;

  undo: () => void;
  redo: () => void;

  // --- pages & pins
  addPage: () => void;
  removePage: (id: string) => void;
  setActivePage: (id: string) => void;
  addPin: (pin: Omit<Pin, "id">) => void;
  removePin: (id: string) => void;

  load: (b: Board, readOnly?: boolean) => void;
  markHydrated: () => void;
  clearPage: () => void;
};

const mapActive = (s: State, fn: (p: Page) => Page): Page[] => s.pages.map((p) => (p.id === s.activePage ? fn(p) : p));

/** Applies an edit and records the previous pages for undo. */
const withHistory = (s: State, pages: Page[]) => ({
  pages,
  past: [...s.past, s.pages].slice(-HISTORY_LIMIT),
  future: [] as Page[][],
});

export const useBoard = create<State>((set) => {
  const first = newPage();
  return {
    pages: [first],
    activePage: first.id,
    theme: "dark",
    pins: [],
    tool: "pen",
    eraserMode: "stroke",
    color: PALETTE[0],
    width: 3,
    selection: { strokes: [], widgets: [] },
    panelOpen: false,
    readOnly: false,
    hydrated: false,
    past: [],
    future: [],

    setTool: (tool) => set((s) => ({ tool, selection: tool === "select" || tool === "lasso" ? s.selection : { strokes: [], widgets: [] } })),
    setEraserMode: (eraserMode) => set({ eraserMode, tool: "eraser" }),
    setColor: (color) => set((s) => ({ color, tool: s.tool === "eraser" || s.tool === "select" || s.tool === "pan" ? "pen" : s.tool })),
    setWidth: (width) => set({ width }),
    setTheme: (theme) => set({ theme }),
    setPanelOpen: (panelOpen) => set({ panelOpen }),
    setSelection: (selection) => set({ selection }),
    setView: (view) => set((s) => ({ pages: mapActive(s, (p) => ({ ...p, view })) })),

    addStroke: (stroke) => set((s) => withHistory(s, mapActive(s, (p) => ({ ...p, strokes: [...p.strokes, stroke] })))),
    replaceStrokes: (remove, add) =>
      set((s) => {
        const gone = new Set(remove);
        return withHistory(s, mapActive(s, (p) => ({ ...p, strokes: [...p.strokes.filter((x) => !gone.has(x.id)), ...add] })));
      }),
    removeSelection: () =>
      set((s) => {
        const { strokes, widgets } = s.selection;
        if (!strokes.length && !widgets.length) return s;
        return {
          ...withHistory(s, mapActive(s, (p) => ({
            ...p,
            strokes: p.strokes.filter((x) => !strokes.includes(x.id)),
            widgets: p.widgets.filter((x) => !widgets.includes(x.id)),
          }))),
          selection: { strokes: [], widgets: [] },
        };
      }),
    addWidget: (w, removeStrokeIds = []) =>
      set((s) => ({
        ...withHistory(s, mapActive(s, (p) => ({
          ...p,
          strokes: p.strokes.filter((x) => !removeStrokeIds.includes(x.id)),
          widgets: [...p.widgets, w],
        }))),
        selection: { strokes: [], widgets: [] },
      })),
    removeWidgets: (ids) =>
      set((s) => withHistory(s, mapActive(s, (p) => ({ ...p, widgets: p.widgets.filter((w) => !ids.includes(w.id)) })))),

    checkpoint: () => set((s) => withHistory(s, s.pages)),
    updateWidget: (id, patch) =>
      set((s) => ({
        pages: mapActive(s, (p) => ({ ...p, widgets: p.widgets.map((w) => (w.id === id ? ({ ...w, ...patch } as Widget) : w)) })),
      })),
    setStrokesLive: (strokes) => set((s) => ({ pages: mapActive(s, (p) => ({ ...p, strokes })) })),
    moveSelection: (dx, dy) =>
      set((s) => {
        const { strokes, widgets } = s.selection;
        return {
          pages: mapActive(s, (p) => ({
            ...p,
            strokes: p.strokes.map((st) =>
              strokes.includes(st.id) ? { ...st, points: st.points.map(([x, y, q]) => [x + dx, y + dy, q] as [number, number, number]) } : st),
            widgets: p.widgets.map((w) => (widgets.includes(w.id) ? { ...w, x: w.x + dx, y: w.y + dy } : w)),
          })),
        };
      }),
    scaleSelection: (f, ox, oy) =>
      set((s) => {
        const { strokes, widgets } = s.selection;
        return {
          pages: mapActive(s, (p) => ({
            ...p,
            strokes: p.strokes.map((st) =>
              strokes.includes(st.id)
                ? { ...st, width: st.width * f, points: st.points.map(([x, y, q]) => [ox + (x - ox) * f, oy + (y - oy) * f, q] as [number, number, number]) }
                : st),
            widgets: p.widgets.map((w) =>
              widgets.includes(w.id)
                ? { ...w, x: ox + (w.x - ox) * f, y: oy + (w.y - oy) * f, w: w.w * f, h: w.h * f }
                : w),
          })),
        };
      }),

    undo: () =>
      set((s) => {
        const prev = s.past[s.past.length - 1];
        if (!prev) return s;
        return { pages: prev, past: s.past.slice(0, -1), future: [s.pages, ...s.future], selection: { strokes: [], widgets: [] } };
      }),
    redo: () =>
      set((s) => {
        const next = s.future[0];
        if (!next) return s;
        return { pages: next, past: [...s.past, s.pages], future: s.future.slice(1), selection: { strokes: [], widgets: [] } };
      }),

    addPage: () => {
      const page = newPage();
      set((s) => ({ pages: [...s.pages, page], activePage: page.id, selection: { strokes: [], widgets: [] } }));
    },
    removePage: (id) =>
      set((s) => {
        if (s.pages.length === 1) return s;
        const pages = s.pages.filter((p) => p.id !== id);
        return { pages, activePage: s.activePage === id ? pages[0].id : s.activePage, past: [], future: [] };
      }),
    setActivePage: (activePage) => set({ activePage, selection: { strokes: [], widgets: [] } }),
    addPin: (pin) => set((s) => ({ pins: [{ ...pin, id: uid() }, ...s.pins], panelOpen: true })),
    removePin: (id) => set((s) => ({ pins: s.pins.filter((p) => p.id !== id) })),

    load: (b, readOnly = false) =>
      set({ pages: b.pages, activePage: b.activePage, theme: b.theme, pins: b.pins, readOnly, past: [], future: [], selection: { strokes: [], widgets: [] } }),
    markHydrated: () => set({ hydrated: true }),
    clearPage: () => set((s) => ({ ...withHistory(s, mapActive(s, (p) => ({ ...p, strokes: [], widgets: [] }))), selection: { strokes: [], widgets: [] } })),
  };
});

export const selectPage = (s: Pick<State, "pages" | "activePage">) => s.pages.find((p) => p.id === s.activePage) ?? s.pages[0];

export const toBoard = (s: Pick<State, "pages" | "activePage" | "theme" | "pins">): Board => ({
  version: BOARD_VERSION,
  theme: s.theme,
  pages: s.pages,
  activePage: s.activePage,
  pins: s.pins,
});

/** Saved-board persistence (autosave). */
const KEY = "edify-board-v1";
export const loadSaved = (): Board | null => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? migrate(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
};
export const saveBoard = (b: Board) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(b));
  } catch {
    /* storage full or blocked: autosave is best-effort */
  }
};
