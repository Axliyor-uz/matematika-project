"use client";

import { useState } from "react";
import { useShallow } from "zustand/react/shallow";
import {
  ArrowArcLeftIcon, ArrowArcRightIcon, CursorIcon, EraserIcon, HandIcon, HighlighterIcon, LassoIcon, PenIcon, TextTIcon, TrashIcon, PaletteIcon,
} from "@phosphor-icons/react";
import { useBoard } from "./store";
import { PALETTE, resolveColor, type Tool } from "./types";
import { useT } from "../i18n/context";

/** Tool palette: vertical on the left on wide screens, a bottom bar on narrow ones. */
export function Toolbar() {
  const t = useT();
  const { tool, setTool, undo, redo, canUndo, canRedo, color, width, setColor, setWidth, theme, eraserMode, setEraserMode, removeSelection, hasSel } = useBoard(useShallow((s) => ({
    tool: s.tool, setTool: s.setTool, undo: s.undo, redo: s.redo, canUndo: s.past.length > 0, canRedo: s.future.length > 0,
    color: s.color, width: s.width, setColor: s.setColor, setWidth: s.setWidth, theme: s.theme, eraserMode: s.eraserMode, setEraserMode: s.setEraserMode,
    removeSelection: s.removeSelection, hasSel: s.selection.strokes.length + s.selection.widgets.length > 0,
  })));
  const [styleOpen, setStyleOpen] = useState(false);

  const tools: { id: Tool; label: string; key: string; icon: typeof PenIcon }[] = [
    { id: "select", label: t.tools.select, key: "V", icon: CursorIcon },
    { id: "pen", label: t.tools.pen, key: "P", icon: PenIcon },
    { id: "highlighter", label: t.tools.highlighter, key: "H", icon: HighlighterIcon },
    { id: "eraser", label: t.tools.eraser, key: "E", icon: EraserIcon },
    { id: "lasso", label: t.tools.lasso, key: "L", icon: LassoIcon },
    { id: "text", label: t.tools.text, key: "T", icon: TextTIcon },
    { id: "pan", label: t.tools.pan, key: "Space", icon: HandIcon },
  ];

  return (
    <nav
      aria-label={t.title} data-widget-ui
      className="absolute z-30 flex gap-1 rounded-2xl border border-[var(--sb-line)] bg-[var(--sb-panel)] p-1 shadow-xl max-md:bottom-3 max-md:left-1/2 max-md:max-w-[calc(100%-1rem)] max-md:-translate-x-1/2 max-md:overflow-x-auto md:left-3 md:top-1/2 md:max-h-[calc(100%-2rem)] md:-translate-y-1/2 md:flex-col md:overflow-y-auto"
    >
      {tools.map(({ id, label, key, icon: Icon }) => (
        <button
          key={id} type="button" aria-label={label} title={`${label} (${key})`} aria-pressed={tool === id}
          className={`sb-btn ${tool === id ? "sb-btn-on" : ""}`}
          onClick={() => { setTool(id); if (id === "eraser") setStyleOpen(true); }}
        >
          <Icon size={24} weight={tool === id ? "fill" : "regular"} />
        </button>
      ))}
      <span className="mx-1 my-1 h-px w-auto bg-[var(--sb-line)] max-md:h-auto max-md:w-px md:w-auto" role="separator" />
      <button type="button" className="sb-btn" aria-label={t.tools.color} title={`${t.tools.color} / ${t.tools.width}`} aria-expanded={styleOpen} onClick={() => setStyleOpen((o) => !o)}>
        <span className="grid place-items-center">
          <PaletteIcon size={22} />
          <span className="-mt-1 h-1.5 w-6 rounded-full" style={{ background: resolveColor(color, theme) }} />
        </span>
      </button>
      <button type="button" className="sb-btn" aria-label={t.tools.undo} title={`${t.tools.undo} (Ctrl+Z)`} disabled={!canUndo} onClick={undo}><ArrowArcLeftIcon size={24} /></button>
      <button type="button" className="sb-btn" aria-label={t.tools.redo} title={`${t.tools.redo} (Ctrl+Shift+Z)`} disabled={!canRedo} onClick={redo}><ArrowArcRightIcon size={24} /></button>
      <button type="button" className="sb-btn" aria-label={t.tools.delete} title={`${t.tools.delete} (Del)`} disabled={!hasSel} onClick={removeSelection}><TrashIcon size={24} /></button>

      {styleOpen && (
        <div className="absolute rounded-2xl border border-[var(--sb-line)] bg-[var(--sb-panel)] p-3 shadow-xl max-md:bottom-[calc(100%+0.5rem)] max-md:left-0 md:left-[calc(100%+0.5rem)] md:top-0 md:w-56">
          <p className="mb-2 text-sm font-bold">{t.tools.color}</p>
          <div className="mb-3 flex flex-wrap gap-2" role="radiogroup" aria-label={t.tools.color}>
            {PALETTE.map((c) => (
              <button
                key={c} type="button" role="radio" aria-checked={color === c} aria-label={c === "ink" ? t.tools.pen : c}
                className="h-9 w-9 rounded-full border-2" style={{ background: resolveColor(c, theme), borderColor: color === c ? "#4da3ff" : "var(--sb-line)" }}
                onClick={() => setColor(c)}
              />
            ))}
          </div>
          <label className="block text-sm font-bold">
            {t.tools.width}: {width}
            <input type="range" min={1} max={14} value={width} className="mt-1 h-8 w-full accent-[#4da3ff]" onChange={(e) => setWidth(Number(e.target.value))} />
          </label>
          {tool === "eraser" && (
            <div className="mt-2 flex flex-col gap-1">
              {(["stroke", "partial"] as const).map((m) => (
                <button key={m} type="button" aria-pressed={eraserMode === m} className={`sb-chip min-h-11 rounded-xl px-3 text-left text-sm font-semibold ${eraserMode === m ? "sb-btn-on" : ""}`} onClick={() => setEraserMode(m)}>
                  {m === "stroke" ? t.tools.eraserStroke : t.tools.eraserPartial}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
