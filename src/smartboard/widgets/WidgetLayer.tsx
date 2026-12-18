"use client";

import dynamic from "next/dynamic";
import { useRef, type ReactNode, type PointerEvent as RPointerEvent } from "react";
import { ArrowsOutSimpleIcon, PushPinIcon, XIcon } from "@phosphor-icons/react";
import { selectPage, useBoard } from "../board/store";
import { pinWidget } from "../board/pins";
import type { Widget } from "../board/types";
import { useT } from "../i18n/context";
import { GraphView } from "./GraphWidget";
import { TextView } from "./TextWidget";

// three.js is large: load it only when a 3D shape is on the board.
const SolidView = dynamic(() => import("./SolidWidget").then((m) => m.SolidView), { ssr: false });

export function WidgetLayer() {
  const widgets = useBoard((s) => selectPage(s).widgets);
  return (
    <div className="pointer-events-none absolute inset-0">
      {widgets.map((w) => (
        <WidgetFrame key={w.id} widget={w}>
          {w.type === "graph" ? <GraphView widget={w} /> : w.type === "solid" ? <SolidView widget={w} /> : <TextView widget={w} />}
        </WidgetFrame>
      ))}
    </div>
  );
}

const MIN_W = 220;
const MIN_H = 160;

/**
 * Positions a widget on the infinite canvas. The frame follows pan/zoom (its box is
 * world size × zoom) while the widget's own controls keep a constant, touch-friendly size.
 */
function WidgetFrame({ widget: w, children }: { widget: Widget; children: ReactNode }) {
  const t = useT();
  const view = useBoard((s) => selectPage(s).view);
  // Only the select tool talks to widgets; every other tool draws / pans / erases straight through them.
  const interactive = useBoard((s) => s.tool === "select" || w.type === "text");
  const readOnly = useBoard((s) => s.readOnly);
  const selected = useBoard((s) => s.selection.widgets.includes(w.id));
  const drag = useRef<{ kind: "move" | "size"; x: number; y: number } | null>(null);

  const start = (kind: "move" | "size", e: RPointerEvent<HTMLElement>) => {
    if (readOnly) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    useBoard.getState().checkpoint();
    useBoard.getState().setSelection({ strokes: [], widgets: [w.id] });
    drag.current = { kind, x: e.clientX, y: e.clientY };
  };
  const move = (e: RPointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = (e.clientX - d.x) / view.k, dy = (e.clientY - d.y) / view.k;
    d.x = e.clientX;
    d.y = e.clientY;
    const cur = selectPage(useBoard.getState()).widgets.find((x) => x.id === w.id);
    if (!cur) return;
    if (d.kind === "move") useBoard.getState().updateWidget(w.id, { x: cur.x + dx, y: cur.y + dy });
    else useBoard.getState().updateWidget(w.id, { w: Math.max(MIN_W / view.k, cur.w + dx), h: Math.max(MIN_H / view.k, cur.h + dy) });
  };
  const end = () => (drag.current = null);

  const left = w.x * view.k + view.x;
  const top = w.y * view.k + view.y;
  const isText = w.type === "text";

  return (
    <div className="absolute" data-widget-id={w.id} style={{ left, top, width: w.w * view.k, height: w.h * view.k }}>
      {!isText && (
        <div
          data-widget-ui
          className="pointer-events-auto absolute -top-9 left-0 right-0 flex h-9 cursor-grab items-center gap-1 rounded-t-xl border border-b-0 border-[var(--sb-line)] bg-[var(--sb-panel)] px-2 text-sm active:cursor-grabbing"
          onPointerDown={(e) => start("move", e)}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
        >
          <span className="flex-1 truncate font-semibold">{w.type === "graph" ? t.graph.title : t.solid.title}</span>
          {!readOnly && (
            <>
              <button type="button" className="sb-btn-sm" aria-label={t.graph.pin} title={t.graph.pin} onPointerDown={(e) => e.stopPropagation()} onClick={() => pinWidget(w)}>
                <PushPinIcon size={18} />
              </button>
              <button
                type="button" className="sb-btn-sm" aria-label={t.tools.delete} title={t.tools.delete}
                onPointerDown={(e) => e.stopPropagation()} onClick={() => useBoard.getState().removeWidgets([w.id])}
              >
                <XIcon size={18} />
              </button>
            </>
          )}
        </div>
      )}
      <div
        data-widget-ui={interactive ? "" : undefined}
        className={`absolute inset-0 overflow-hidden ${isText ? "rounded-md" : "rounded-b-xl border border-[var(--sb-line)] bg-[var(--sb-widget)]"} ${selected ? "outline outline-2 outline-[#4da3ff]" : ""}`}
        style={{ pointerEvents: interactive ? "auto" : "none" }}
        onPointerDown={() => !isText && !readOnly && useBoard.getState().setSelection({ strokes: [], widgets: [w.id] })}
      >
        {children}
      </div>
      {!isText && !readOnly && (
        <button
          type="button" data-widget-ui aria-label="Resize"
          className="pointer-events-auto absolute -bottom-3 -right-3 grid h-8 w-8 cursor-nwse-resize place-items-center rounded-full border border-[var(--sb-line)] bg-[var(--sb-panel)]"
          onPointerDown={(e) => start("size", e)} onPointerMove={move} onPointerUp={end} onPointerCancel={end}
        >
          <ArrowsOutSimpleIcon size={16} />
        </button>
      )}
    </div>
  );
}
