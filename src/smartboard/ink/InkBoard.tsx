"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { useBoard, selectPage, uid } from "../board/store";
import type { InkPoint, Stroke, View } from "../board/types";
import { resolveColor } from "../board/types";
import { cutHandlers } from "../widgets/registry";
import { WidgetLayer } from "../widgets/WidgetLayer";
import { SelectionBar } from "./SelectionBar";
import {
  eraseFrom, inPolygon, paintStroke, simplify, strokeBounds, strokeInLasso, strokeLength, touchesCircle, unionRects, type Rect,
} from "./draw";

const MIN_K = 0.1;
const MAX_K = 8;
const HANDLE = 14;

type Gesture =
  | { kind: "stroke"; points: InkPoint[]; pointerType: string }
  | { kind: "lasso"; points: [number, number][]; rect: boolean }
  | { kind: "erase"; x: number; y: number; started: boolean }
  | { kind: "pan"; sx: number; sy: number; view: View }
  | { kind: "move"; lx: number; ly: number }
  | { kind: "scale"; ox: number; oy: number; d0: number; last: number }
  | { kind: "pinch"; d0: number; mid: { x: number; y: number }; view: View };

/** The board surface: infinite canvas, ink input, selection and the widget layer. */
export function InkBoard({ onStrokeDone }: { onStrokeDone?: (s: Stroke) => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLCanvasElement>(null);
  const liveRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const gesture = useRef<Gesture | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const penSeen = useRef(false);
  const spaceDown = useRef(false);
  const raf = useRef(0);

  const page = useBoard(selectPage);
  const theme = useBoard((s) => s.theme);
  const selection = useBoard((s) => s.selection);
  const tool = useBoard((s) => s.tool);
  const readOnly = useBoard((s) => s.readOnly);
  const { strokes, widgets, view } = page;

  // ---- sizing --------------------------------------------------------------
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const r = entry.contentRect;
      setSize({ w: Math.round(r.width), h: Math.round(r.height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const worldOf = useCallback((clientX: number, clientY: number) => {
    const r = rootRef.current!.getBoundingClientRect();
    const v = selectPage(useBoard.getState()).view;
    return { x: (clientX - r.left - v.x) / v.k, y: (clientY - r.top - v.y) / v.k };
  }, []);

  // ---- committed strokes ---------------------------------------------------
  useEffect(() => {
    const canvas = baseRef.current;
    if (!canvas || !size.w) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size.w * dpr;
    canvas.height = size.h * dpr;
    const ctx = canvas.getContext("2d")!;
    ctx.setTransform(dpr * view.k, 0, 0, dpr * view.k, dpr * view.x, dpr * view.y);
    const x0 = -view.x / view.k, y0 = -view.y / view.k, x1 = x0 + size.w / view.k, y1 = y0 + size.h / view.k;
    for (const s of strokes) {
      const b = strokeBounds(s);
      const pad = s.width * 4;
      if (b.x + b.w + pad < x0 || b.x - pad > x1 || b.y + b.h + pad < y0 || b.y - pad > y1) continue; // off screen
      paintStroke(ctx, s, theme);
    }
  }, [strokes, view, theme, size]);

  // ---- selection geometry ----------------------------------------------------
  const selRect = useCallback((): Rect | null => {
    const p = selectPage(useBoard.getState());
    const sel = useBoard.getState().selection;
    const rects: Rect[] = [
      ...p.strokes.filter((s) => sel.strokes.includes(s.id)).map(strokeBounds),
      ...p.widgets.filter((w) => sel.widgets.includes(w.id)).map((w) => ({ x: w.x, y: w.y, w: w.w, h: w.h })),
    ];
    return unionRects(rects);
  }, []);

  // ---- live layer (current stroke, lasso, eraser ring, selection box) ------------
  const drawLive = useCallback(() => {
    const canvas = liveRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const st = useBoard.getState();
    const v = selectPage(st).view;
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr * v.k, 0, 0, dpr * v.k, dpr * v.x, dpr * v.y);
    const g = gesture.current;
    if (g?.kind === "stroke" && g.points.length) {
      paintStroke(ctx, { id: "live", points: g.points, color: st.color, width: st.width, kind: st.tool === "highlighter" ? "highlighter" : "pen" }, st.theme);
    }
    ctx.lineWidth = 1.5 / v.k;
    ctx.setLineDash([6 / v.k, 5 / v.k]);
    if (g?.kind === "lasso" && g.points.length > 1) {
      ctx.strokeStyle = "#4da3ff";
      ctx.fillStyle = "rgba(77,163,255,0.08)";
      ctx.beginPath();
      g.points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    if (g?.kind === "erase") {
      ctx.setLineDash([]);
      ctx.strokeStyle = resolveColor("ink", st.theme);
      ctx.beginPath();
      ctx.arc(g.x, g.y, 14 / v.k, 0, Math.PI * 2);
      ctx.stroke();
    }
    const r = selRect();
    if (r && (st.selection.strokes.length || st.selection.widgets.length)) {
      const pad = 8 / v.k;
      ctx.strokeStyle = "#4da3ff";
      ctx.setLineDash([6 / v.k, 5 / v.k]);
      ctx.strokeRect(r.x - pad, r.y - pad, r.w + 2 * pad, r.h + 2 * pad);
      ctx.setLineDash([]);
      ctx.fillStyle = "#4da3ff";
      const hs = HANDLE / v.k;
      ctx.fillRect(r.x + r.w + pad - hs / 2, r.y + r.h + pad - hs / 2, hs, hs);
    }
  }, [selRect]);

  const scheduleLive = useCallback(() => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(drawLive);
  }, [drawLive]);

  useEffect(() => {
    const canvas = liveRef.current;
    if (canvas && size.w) {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = size.w * dpr;
      canvas.height = size.h * dpr;
    }
    drawLive();
  }, [size, view, selection, strokes, widgets, drawLive]);

  // ---- wheel zoom (needs a non-passive listener to stop page scroll) ---------------
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const st = useBoard.getState();
      const v = selectPage(st).view;
      const r = el.getBoundingClientRect();
      const mx = e.clientX - r.left, my = e.clientY - r.top;
      if (!e.ctrlKey && !e.metaKey && Math.abs(e.deltaX) > Math.abs(e.deltaY) * 2) {
        st.setView({ ...v, x: v.x - e.deltaX });
        return;
      }
      const k = Math.min(MAX_K, Math.max(MIN_K, v.k * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015))));
      const wx = (mx - v.x) / v.k, wy = (my - v.y) / v.k;
      st.setView({ k, x: mx - wx * k, y: my - wy * k });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code === "Space" && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        spaceDown.current = true;
        if (e.target === document.body) e.preventDefault();
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === "Space") spaceDown.current = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  // ---- pointer input ---------------------------------------------------------------
  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-widget-ui]")) return;
    const st = useBoard.getState();
    const root = rootRef.current!;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (e.pointerType === "pen") penSeen.current = true;
    root.setPointerCapture(e.pointerId);

    // Second finger: switch to pinch zoom / pan and drop any stroke in progress.
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gesture.current = {
        kind: "pinch",
        d0: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
        view: selectPage(st).view,
      };
      scheduleLive();
      return;
    }
    if (pointers.current.size > 2) return;

    const w = worldOf(e.clientX, e.clientY);
    const v = selectPage(st).view;
    const panning = e.button === 1 || spaceDown.current || st.tool === "pan" || (e.pointerType === "touch" && penSeen.current);
    if (panning || st.readOnly) {
      gesture.current = { kind: "pan", sx: e.clientX, sy: e.clientY, view: v };
      return;
    }

    // Pressing inside the current selection moves it; its corner square scales it.
    const r = selRect();
    const hasSel = st.selection.strokes.length > 0 || st.selection.widgets.length > 0;
    if (r && hasSel && (st.tool === "select" || st.tool === "lasso")) {
      const pad = 8 / v.k;
      const hs = (HANDLE * 1.6) / v.k;
      const cx = r.x + r.w + pad, cy = r.y + r.h + pad;
      if (Math.abs(w.x - cx) <= hs / 2 && Math.abs(w.y - cy) <= hs / 2) {
        st.checkpoint();
        const ox = r.x, oy = r.y;
        gesture.current = { kind: "scale", ox, oy, d0: Math.hypot(w.x - ox, w.y - oy) || 1, last: 1 };
        return;
      }
      if (w.x >= r.x - pad && w.x <= r.x + r.w + pad && w.y >= r.y - pad && w.y <= r.y + r.h + pad) {
        st.checkpoint();
        gesture.current = { kind: "move", lx: w.x, ly: w.y };
        return;
      }
    }

    switch (st.tool) {
      case "pen":
      case "highlighter":
        st.setSelection({ strokes: [], widgets: [] });
        gesture.current = { kind: "stroke", pointerType: e.pointerType, points: [[w.x, w.y, e.pointerType === "mouse" ? 0.5 : e.pressure || 0.5]] };
        break;
      case "eraser":
        gesture.current = { kind: "erase", x: w.x, y: w.y, started: false };
        eraseAt(w.x, w.y);
        break;
      case "lasso":
      case "select":
        gesture.current = { kind: "lasso", points: [[w.x, w.y]], rect: st.tool === "select" };
        if (hasSel) st.setSelection({ strokes: [], widgets: [] });
        break;
      case "text":
        createText(w.x, w.y);
        break;
    }
    scheduleLive();
  };

  const eraseAt = (x: number, y: number) => {
    const st = useBoard.getState();
    const g = gesture.current;
    const r = 14 / selectPage(st).view.k;
    const current = selectPage(st).strokes;
    let changed = false;
    const next: Stroke[] = [];
    for (const s of current) {
      if (st.eraserMode === "stroke") {
        if (touchesCircle(s, x, y, r)) changed = true;
        else next.push(s);
      } else {
        const pieces = eraseFrom(s, x, y, r, uid);
        if (pieces === null) next.push(s);
        else {
          changed = true;
          next.push(...pieces);
        }
      }
    }
    if (changed) {
      if (g?.kind === "erase" && !g.started) {
        st.checkpoint();
        g.started = true;
      }
      st.setStrokesLive(next);
    }
  };

  const createText = (x: number, y: number) => {
    const st = useBoard.getState();
    const id = uid();
    st.addWidget({ id, type: "text", x, y: y - 14, w: 240, h: 56, text: "", size: 22, color: "ink" });
    st.setSelection({ strokes: [], widgets: [] });
    st.setTool("select");
  };

  const onPointerMove = (e: RPointerEvent<HTMLDivElement>) => {
    const prev = pointers.current.get(e.pointerId);
    if (prev) pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (!g) {
      if (tool === "eraser") {
        // Show the eraser ring while hovering.
        const w = worldOf(e.clientX, e.clientY);
        gesture.current = null;
        const ctxLive = liveRef.current?.getContext("2d");
        if (ctxLive) {
          drawLive();
          const v = selectPage(useBoard.getState()).view;
          const dpr = window.devicePixelRatio || 1;
          ctxLive.setTransform(dpr * v.k, 0, 0, dpr * v.k, dpr * v.x, dpr * v.y);
          ctxLive.lineWidth = 1.5 / v.k;
          ctxLive.strokeStyle = resolveColor("ink", useBoard.getState().theme);
          ctxLive.beginPath();
          ctxLive.arc(w.x, w.y, 14 / v.k, 0, Math.PI * 2);
          ctxLive.stroke();
        }
      }
      return;
    }
    const st = useBoard.getState();
    if (g.kind === "pinch") {
      if (pointers.current.size < 2) return;
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const r = rootRef.current!.getBoundingClientRect();
      const k = Math.min(MAX_K, Math.max(MIN_K, g.view.k * (d / g.d0)));
      const wx = (g.mid.x - r.left - g.view.x) / g.view.k, wy = (g.mid.y - r.top - g.view.y) / g.view.k;
      st.setView({ k, x: mid.x - r.left - wx * k, y: mid.y - r.top - wy * k });
      return;
    }
    if (g.kind === "pan") {
      st.setView({ ...g.view, x: g.view.x + e.clientX - g.sx, y: g.view.y + e.clientY - g.sy });
      return;
    }
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [];
    const list = events.length ? events : [e.nativeEvent];
    for (const ev of list) {
      const w = worldOf(ev.clientX, ev.clientY);
      if (g.kind === "stroke") g.points.push([w.x, w.y, g.pointerType === "mouse" ? 0.5 : ev.pressure || 0.5]);
      else if (g.kind === "lasso") g.points.push([w.x, w.y]);
      else if (g.kind === "erase") {
        g.x = w.x;
        g.y = w.y;
        eraseAt(w.x, w.y);
      } else if (g.kind === "move") {
        st.moveSelection(w.x - g.lx, w.y - g.ly);
        g.lx = w.x;
        g.ly = w.y;
      } else if (g.kind === "scale") {
        const f = Math.hypot(w.x - g.ox, w.y - g.oy) / g.d0;
        const clamped = Math.min(6, Math.max(0.15, f));
        st.scaleSelection(clamped / g.last, g.ox, g.oy);
        g.last = clamped;
      }
    }
    scheduleLive();
  };

  const finishStroke = (g: Extract<Gesture, { kind: "stroke" }>) => {
    const st = useBoard.getState();
    if (g.points.length < 2) g.points.push([g.points[0][0] + 0.01, g.points[0][1], g.points[0][2]]); // a tap makes a dot
    const points = simplify(g.points);
    const stroke: Stroke = {
      id: uid(), points, color: st.color, width: st.width, kind: st.tool === "highlighter" ? "highlighter" : "pen",
    };
    // A straight pen line across a 3D widget is a cutting plane, not ink.
    if (stroke.kind === "pen" && cutAcrossSolid(points)) return;
    st.addStroke(stroke);
    onStrokeDone?.(stroke);
  };

  const cutAcrossSolid = (points: InkPoint[]) => {
    const first = points[0], last = points[points.length - 1];
    const chord = Math.hypot(last[0] - first[0], last[1] - first[1]);
    if (chord < 40 || strokeLength(points) > chord * 1.15) return false;
    const st = useBoard.getState();
    const p = selectPage(st);
    for (const w of p.widgets) {
      if (w.type !== "solid") continue;
      const inside = (x: number, y: number) => x >= w.x && x <= w.x + w.w && y >= w.y && y <= w.y + w.h;
      if (!inside(first[0], first[1]) && !inside(last[0], last[1]) && !inside((first[0] + last[0]) / 2, (first[1] + last[1]) / 2)) continue;
      const handler = cutHandlers.get(w.id);
      const box = rootRef.current!.getBoundingClientRect();
      // The widget wants screen (client) coordinates so it can unproject them through its camera.
      const toLocal = (x: number, y: number) => ({ x: box.left + x * p.view.k + p.view.x, y: box.top + y * p.view.k + p.view.y });
      if (handler?.(toLocal(first[0], first[1]), toLocal(last[0], last[1]))) return true;
    }
    return false;
  };

  const finishLasso = (g: Extract<Gesture, { kind: "lasso" }>) => {
    const st = useBoard.getState();
    const p = selectPage(st);
    let poly = g.points;
    if (g.rect) {
      // Select tool: a drag draws a rectangle; a click selects the stroke or widget under it.
      const [sx, sy] = g.points[0];
      const [ex, ey] = g.points[g.points.length - 1];
      if (Math.hypot(ex - sx, ey - sy) * p.view.k < 6) {
        const r = 8 / p.view.k;
        const hit = [...p.strokes].reverse().find((s) => touchesCircle(s, sx, sy, r));
        const wHit = [...p.widgets].reverse().find((w) => sx >= w.x && sx <= w.x + w.w && sy >= w.y && sy <= w.y + w.h);
        st.setSelection(hit ? { strokes: [hit.id], widgets: [] } : wHit ? { strokes: [], widgets: [wHit.id] } : { strokes: [], widgets: [] });
        return;
      }
      poly = [[sx, sy], [ex, sy], [ex, ey], [sx, ey]];
    }
    const strokesIn = p.strokes.filter((s) => strokeInLasso(s, poly)).map((s) => s.id);
    const widgetsIn = p.widgets.filter((w) => inPolygon(w.x + w.w / 2, w.y + w.h / 2, poly)).map((w) => w.id);
    st.setSelection({ strokes: strokesIn, widgets: widgetsIn });
  };

  const endPointer = (e: RPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    if (g?.kind === "pinch") {
      if (pointers.current.size < 2) gesture.current = null;
    } else {
      gesture.current = null;
      if (g?.kind === "stroke") finishStroke(g);
      else if (g?.kind === "lasso") finishLasso(g);
    }
    scheduleLive();
  };

  const cursor = tool === "pan" ? "grab" : tool === "text" ? "text" : tool === "select" ? "default" : "crosshair";

  return (
    <div
      ref={rootRef}
      className="absolute inset-0 touch-none select-none overflow-hidden"
      style={{
        cursor,
        // dotted paper that moves and scales with the board
        backgroundImage: "radial-gradient(var(--sb-dot) 1.6px, transparent 1.7px)",
        backgroundSize: `${28 * view.k}px ${28 * view.k}px`,
        backgroundPosition: `${view.x}px ${view.y}px`,
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endPointer}
      onPointerCancel={endPointer}
      onDragStart={(e) => e.preventDefault()}
      data-board-surface
    >
      <canvas ref={baseRef} className="absolute inset-0 h-full w-full" />
      <WidgetLayer />
      <canvas ref={liveRef} className="pointer-events-none absolute inset-0 h-full w-full" />
      {!readOnly && <SelectionBar rect={selRect()} />}
    </div>
  );
}
