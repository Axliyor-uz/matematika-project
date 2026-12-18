"use client";

import { PushPinIcon, TrashIcon } from "@phosphor-icons/react";
import { useBoard, selectPage } from "../board/store";
import { useT } from "../i18n/context";
import { pinFromSelection } from "../board/pins";
import type { Rect } from "./draw";

/** Floating actions next to the lasso selection: pin it, delete it. */
export function SelectionBar({ rect }: { rect: Rect | null }) {
  const t = useT();
  const view = useBoard((s) => selectPage(s).view);
  const hasSel = useBoard((s) => s.selection.strokes.length + s.selection.widgets.length > 0);
  if (!rect || !hasSel) return null;
  const left = (rect.x + rect.w / 2) * view.k + view.x;
  const top = rect.y * view.k + view.y - 56;
  return (
    <div
      data-widget-ui
      className="absolute z-20 flex -translate-x-1/2 gap-1 rounded-full border border-[var(--sb-line)] bg-[var(--sb-panel)] p-1 shadow-lg"
      style={{ left, top: Math.max(8, top) }}
    >
      <button type="button" className="sb-btn" aria-label={t.panel.pinNote} title={t.panel.pinNote} onClick={() => pinFromSelection(t.panel.pinNote)}>
        <PushPinIcon size={20} />
      </button>
      <button type="button" className="sb-btn" aria-label={t.tools.delete} title={t.tools.delete} onClick={() => useBoard.getState().removeSelection()}>
        <TrashIcon size={20} />
      </button>
    </div>
  );
}
