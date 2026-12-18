"use client";

import "katex/dist/katex.min.css";
import katex from "katex";
import { useEffect, useMemo, useRef, useState } from "react";
import { EyeIcon, EyeSlashIcon, MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon, PauseIcon, PencilSimpleIcon, PlayIcon, PlusIcon, ArrowCounterClockwiseIcon, TrashIcon } from "@phosphor-icons/react";
import { useBoard } from "../board/store";
import type { GraphWidget } from "../board/types";
import { useT } from "../i18n/context";
import { analyze, type Mark } from "../math/analyze";
import { ParseError, parseEquation, type ParsedFunction } from "../math/parse";
import { CURVE_COLORS, detectParams } from "./factory";
import { drawPlot, markNear, visibleRange, type PlotCurve } from "./plotter";

type Compiled = { id: string; fn: ParsedFunction | null; error: string | null };

/** Interactive graph: equations, one slider per free parameter, pan/zoom and hover readouts. */
export function GraphView({ widget }: { widget: GraphWidget }) {
  const t = useT();
  const theme = useBoard((s) => s.theme);
  const k = useBoard((s) => s.pages.find((p) => p.id === s.activePage)?.view.k ?? 1);
  const readOnly = useBoard((s) => s.readOnly);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hover, setHover] = useState<{ x: number; y: number } | null>(null);
  const [marks, setMarks] = useState<Mark[][]>([]);
  const [playing, setPlaying] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const width = Math.max(120, Math.round(widget.w * k));
  const height = Math.max(120, Math.round(widget.h * k));
  const update = (patch: Partial<GraphWidget>) => useBoard.getState().updateWidget(widget.id, patch);

  // Parse every equation once per text change (the sliders only change numbers, not the parse).
  const sourcesKey = widget.equations.map((e) => e.source).join("\n");
  const compiled: Compiled[] = useMemo(
    () =>
      sourcesKey.split("\n").map((src, i) => {
        try {
          return { id: String(i), fn: parseEquation(src), error: null };
        } catch (e) {
          return { id: String(i), fn: null, error: e instanceof ParseError ? e.message : "error" };
        }
      }),
    [sourcesKey],
  );

  const values = useMemo(() => Object.fromEntries(Object.entries(widget.params).map(([n, p]) => [n, p.value])), [widget.params]);
  const curves: PlotCurve[] = useMemo(
    () =>
      widget.equations.flatMap((e, i) => {
        const fn = compiled[i]?.fn;
        return fn ? [{ fn: (x: number) => fn.evaluate(x, values), color: e.color, relation: fn.relation, visible: e.visible }] : [];
      }),
    [widget.equations, compiled, values],
  );

  // Equations typed later may bring new parameters: give them sliders.
  useEffect(() => {
    const next = detectParams(widget.equations.map((e) => e.source), widget.params);
    const same = Object.keys(next).length === Object.keys(widget.params).length && Object.keys(next).every((n) => n in widget.params);
    if (!same) useBoard.getState().updateWidget(widget.id, { params: next });
  }, [widget.equations, widget.params, widget.id]);

  // Roots / extrema / intersections are expensive: recompute after the sliders settle.
  useEffect(() => {
    const id = setTimeout(() => {
      const r = visibleRange(widget.view, width, height);
      const lines = curves.filter((c) => c.visible && c.relation === "=");
      setMarks(lines.length ? analyze(lines.map((c) => ({ f: c.fn })), r.x0, r.x1) : []);
    }, 140);
    return () => clearTimeout(id);
  }, [curves, widget.view, width, height]);

  // Repaint immediately on any change (cheap: ~one sample per 1.5 px per curve).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    drawPlot(canvas.getContext("2d")!, { width, height, dpr, view: widget.view, curves, marks, hoverX: hover?.x ?? null, theme });
  }, [width, height, widget.view, curves, marks, hover, theme]);

  // Wheel zooms the graph (must be a non-passive native listener; stops the board from zooming too).
  const viewRef = useRef(widget.view);
  useEffect(() => {
    viewRef.current = widget.view;
  });
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const v = viewRef.current;
      const rect = el.getBoundingClientRect();
      const px = e.clientX - rect.left - rect.width / 2, py = e.clientY - rect.top - rect.height / 2;
      const scale = Math.min(4000, Math.max(2, v.scale * Math.exp(-e.deltaY * 0.0015)));
      // keep the point under the cursor fixed
      const mx = v.cx + px / v.scale, my = v.cy - py / v.scale;
      useBoard.getState().updateWidget(widget.id, { view: { scale, cx: mx - px / scale, cy: my + py / scale } });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [widget.id]);

  const drag = useRef<{ x: number; y: number } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const onMove = (e: React.PointerEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const local = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    if (drag.current) {
      const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y;
      drag.current = { x: e.clientX, y: e.clientY };
      update({ view: { ...widget.view, cx: widget.view.cx - dx / widget.view.scale, cy: widget.view.cy + dy / widget.view.scale } });
    }
    setHover(local);
  };
  const onUp = () => (drag.current = null);

  // Play button: sweeps one parameter back and forth across its range.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let dir = 1;
    let last = performance.now();
    const tick = (now: number) => {
      const p = useBoard.getState().pages.flatMap((pg) => pg.widgets).find((w) => w.id === widget.id);
      const par = p?.type === "graph" ? p.params[playing] : undefined;
      if (!par) return;
      const speed = (par.max - par.min) / 4; // one sweep in 4 s
      let v = par.value + dir * speed * ((now - last) / 1000);
      last = now;
      if (v >= par.max) { v = par.max; dir = -1; }
      if (v <= par.min) { v = par.min; dir = 1; }
      useBoard.getState().updateWidget(widget.id, { params: { ...(p as GraphWidget).params, [playing]: { ...par, value: v } } });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, widget.id]);

  const near = hover ? markNear(marks, widget.view, width, height, hover.x, hover.y) : null;
  const setEq = (i: number, patch: Partial<GraphWidget["equations"][number]>) =>
    update({ equations: widget.equations.map((e, j) => (j === i ? { ...e, ...patch } : e)) });

  const zoomBy = (f: number) => update({ view: { ...widget.view, scale: Math.min(4000, Math.max(2, widget.view.scale * f)) } });
  const paramEntries = Object.entries(widget.params);

  return (
    <div className="relative h-full w-full" style={{ color: "var(--sb-ink)" }}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 cursor-crosshair touch-none active:cursor-grabbing"
        style={{ width, height }}
        role="img"
        aria-label={`${t.graph.title}: ${widget.equations.map((e) => e.source).join(", ")}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerLeave={() => setHover(null)}
        onDoubleClick={() => update({ view: { cx: 0, cy: 0, scale: 40 } })}
      />

      {/* legend */}
      <ul data-widget-ui className="pointer-events-auto absolute left-2 top-2 flex max-w-[85%] flex-col gap-1">
        {widget.equations.map((e, i) => (
          <EquationRow
            key={e.id} eq={e} error={compiled[i]?.error ? t.graph.invalid : null} readOnly={readOnly}
            onChange={(patch) => setEq(i, patch)}
            onRemove={() => update({ equations: widget.equations.filter((_, j) => j !== i) })}
          />
        ))}
        {adding && !readOnly && (
          <li>
            <EquationInput
              initial="" onCancel={() => setAdding(false)}
              onSubmit={(src) => {
                update({ equations: [...widget.equations, { id: crypto.randomUUID().slice(0, 8), source: src, color: CURVE_COLORS[widget.equations.length % CURVE_COLORS.length], visible: true }] });
                setAdding(false);
              }}
            />
          </li>
        )}
      </ul>

      {/* zoom controls */}
      <div data-widget-ui className="pointer-events-auto absolute right-2 top-2 flex flex-col gap-1">
        {!readOnly && (
          <button type="button" className="sb-btn-sm sb-chip" aria-label={t.graph.add} title={t.graph.add} onClick={() => setAdding(true)}>
            <PlusIcon size={18} />
          </button>
        )}
        <button type="button" className="sb-btn-sm sb-chip" aria-label="+" onClick={() => zoomBy(1.4)}><MagnifyingGlassPlusIcon size={18} /></button>
        <button type="button" className="sb-btn-sm sb-chip" aria-label="−" onClick={() => zoomBy(1 / 1.4)}><MagnifyingGlassMinusIcon size={18} /></button>
        <button type="button" className="sb-btn-sm sb-chip" aria-label={t.graph.reset} title={t.graph.reset} onClick={() => update({ view: { cx: 0, cy: 0, scale: 40 } })}>
          <ArrowCounterClockwiseIcon size={18} />
        </button>
      </div>

      {/* hovered special point */}
      {near && hover && (
        <div className="pointer-events-none absolute rounded-md bg-[var(--sb-panel)] px-2 py-1 text-xs font-semibold shadow" style={{ left: Math.min(hover.x + 12, width - 150), top: Math.max(4, hover.y - 34) }}>
          {t.graph[near.kind]} ({Math.round(near.x * 100) / 100}; {Math.round(near.y * 100) / 100})
        </div>
      )}

      {/* sliders */}
      {paramEntries.length > 0 && (
        <div data-widget-ui className="pointer-events-auto absolute bottom-2 left-2 right-2 flex flex-col gap-1 rounded-xl border border-[var(--sb-line)] bg-[var(--sb-panel)] p-2" role="group" aria-label={t.graph.params}>
          {paramEntries.map(([name, p]) => (
            <ParamSlider
              key={name} name={name} param={p} playing={playing === name} readOnly={readOnly}
              onChange={(np) => update({ params: { ...widget.params, [name]: np } })}
              onPlay={() => setPlaying(playing === name ? null : name)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Latex({ source }: { source: string }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(source.replace(/^f\s*\(x\)/, "f(x)"), { throwOnError: false, strict: false });
    } catch {
      return source;
    }
  }, [source]);
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

function EquationRow({
  eq, error, readOnly, onChange, onRemove,
}: {
  eq: GraphWidget["equations"][number]; error: string | null; readOnly: boolean;
  onChange: (p: Partial<GraphWidget["equations"][number]>) => void; onRemove: () => void;
}) {
  const t = useT();
  const [editing, setEditing] = useState(false);
  if (editing)
    return (
      <li>
        <EquationInput initial={eq.source} onCancel={() => setEditing(false)} onSubmit={(src) => { onChange({ source: src }); setEditing(false); }} />
      </li>
    );
  return (
    <li className="flex items-center gap-1 rounded-lg border border-[var(--sb-line)] bg-[var(--sb-panel)] py-0.5 pl-1 pr-1 text-[15px]" style={{ borderLeft: `5px solid ${eq.color}` }}>
      <button type="button" className="sb-btn-sm" aria-label={t.graph.hide} aria-pressed={eq.visible} onClick={() => onChange({ visible: !eq.visible })}>
        {eq.visible ? <EyeIcon size={16} /> : <EyeSlashIcon size={16} />}
      </button>
      <span className={eq.visible ? "" : "opacity-40"}><Latex source={eq.source} /></span>
      {error && <span className="text-xs font-semibold text-[#ff6b6b]">{error}</span>}
      {!readOnly && (
        <>
          <button type="button" className="sb-btn-sm" aria-label={t.chip.edit} onClick={() => setEditing(true)}><PencilSimpleIcon size={16} /></button>
          <button type="button" className="sb-btn-sm" aria-label={t.graph.remove} onClick={onRemove}><TrashIcon size={16} /></button>
        </>
      )}
    </li>
  );
}

function EquationInput({ initial, onSubmit, onCancel }: { initial: string; onSubmit: (s: string) => void; onCancel: () => void }) {
  const t = useT();
  const [text, setText] = useState(initial);
  return (
    <form
      className="flex gap-1"
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim()) onSubmit(text.trim());
      }}
    >
      <input
        autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder={t.chip.placeholder} aria-label={t.graph.add}
        className="h-11 w-52 rounded-lg border border-[var(--sb-line)] bg-[var(--sb-panel)] px-2 text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-[#4da3ff]"
        onKeyDown={(e) => e.key === "Escape" && onCancel()}
      />
      <button type="submit" className="sb-btn-sm sb-chip" aria-label="OK">OK</button>
    </form>
  );
}

function ParamSlider({
  name, param, playing, readOnly, onChange, onPlay,
}: {
  name: string; param: GraphWidget["params"][string]; playing: boolean; readOnly: boolean;
  onChange: (p: GraphWidget["params"][string]) => void; onPlay: () => void;
}) {
  const t = useT();
  const step = (param.max - param.min) / 200;
  return (
    <div className="flex items-center gap-2 text-sm">
      <button type="button" className="sb-btn-sm" aria-label={playing ? t.graph.pause : t.graph.play} onClick={onPlay}>
        {playing ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
      </button>
      <label className="flex flex-1 items-center gap-2">
        <span className="w-6 font-serif text-lg italic">{name}</span>
        <NumberField label={`${name} ${t.graph.min_}`} value={param.min} disabled={readOnly} onChange={(v) => onChange({ ...param, min: Math.min(v, param.max - 0.1), value: Math.max(v, param.value) })} />
        <input
          type="range" className="h-8 min-w-0 flex-1 accent-[#4da3ff]" min={param.min} max={param.max} step={step} value={param.value}
          aria-label={name}
          onChange={(e) => onChange({ ...param, value: Number(e.target.value) })}
        />
        <NumberField label={`${name} ${t.graph.max_}`} value={param.max} disabled={readOnly} onChange={(v) => onChange({ ...param, max: Math.max(v, param.min + 0.1), value: Math.min(v, param.value) })} />
        <output className="w-12 text-right font-semibold tabular-nums">{Math.round(param.value * 100) / 100}</output>
      </label>
    </div>
  );
}

function NumberField({ value, onChange, label, disabled }: { value: number; onChange: (v: number) => void; label: string; disabled: boolean }) {
  return (
    <input
      type="number" aria-label={label} disabled={disabled} defaultValue={value} key={value}
      className="h-8 w-14 rounded-md border border-[var(--sb-line)] bg-transparent px-1 text-center text-xs"
      onBlur={(e) => Number.isFinite(e.target.valueAsNumber) && onChange(e.target.valueAsNumber)}
      onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
    />
  );
}
