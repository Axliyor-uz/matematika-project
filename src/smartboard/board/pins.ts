import { selectPage, uid, useBoard } from "./store";
import type { Pin, Widget } from "./types";

/** A short readable name for the side panel. */
export function widgetLabel(w: Widget): string {
  if (w.type === "graph") return w.equations.map((e) => e.source).join(" · ") || "Graph";
  if (w.type === "solid") return w.solid;
  return w.text.slice(0, 30) || "Text";
}

export function pinWidget(w: Widget) {
  const kind: Pin["kind"] = w.type === "graph" ? "graph" : w.type === "solid" ? "solid" : "note";
  useBoard.getState().addPin({ label: widgetLabel(w), kind, widgets: [w], strokes: [] });
}

/** Pins whatever the lasso has selected (strokes and widgets together). */
export function pinFromSelection(fallbackLabel: string) {
  const st = useBoard.getState();
  const page = selectPage(st);
  const strokes = page.strokes.filter((s) => st.selection.strokes.includes(s.id));
  const widgets = page.widgets.filter((w) => st.selection.widgets.includes(w.id));
  if (!strokes.length && !widgets.length) return;
  const label = widgets.length ? widgets.map(widgetLabel).join(" · ") : fallbackLabel;
  st.addPin({ label, kind: widgets[0]?.type === "graph" ? "graph" : widgets[0]?.type === "solid" ? "solid" : "note", widgets, strokes });
}

/** Puts a pinned item back on the board, to the right of what is visible, with fresh ids. */
export function insertPin(pin: Pin, viewWidth: number) {
  const st = useBoard.getState();
  const view = selectPage(st).view;
  const baseX = (viewWidth * 0.3 - view.x) / view.k;
  const baseY = (80 - view.y) / view.k;
  const minX = Math.min(...pin.widgets.map((w) => w.x), ...pin.strokes.flatMap((s) => s.points.map((p) => p[0])));
  const minY = Math.min(...pin.widgets.map((w) => w.y), ...pin.strokes.flatMap((s) => s.points.map((p) => p[1])));
  const dx = baseX - minX, dy = baseY - minY;
  for (const s of pin.strokes) st.addStroke({ ...s, id: uid(), points: s.points.map(([x, y, p]) => [x + dx, y + dy, p]) });
  for (const w of pin.widgets) st.addWidget({ ...w, id: uid(), x: w.x + dx, y: w.y + dy });
}
