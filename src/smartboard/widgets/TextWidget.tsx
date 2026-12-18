"use client";

import { useEffect, useRef } from "react";
import { selectPage, useBoard } from "../board/store";
import { resolveColor, type TextWidget } from "../board/types";
import { useT } from "../i18n/context";

/** A plain text box on the board. It grows with its text and removes itself if left empty. */
export function TextView({ widget }: { widget: TextWidget }) {
  const t = useT();
  const theme = useBoard((s) => s.theme);
  const k = useBoard((s) => selectPage(s).view.k);
  const readOnly = useBoard((s) => s.readOnly);
  const ref = useRef<HTMLTextAreaElement>(null);

  // Focus a fresh box. Slightly delayed: the click that created it would otherwise take focus right back.
  useEffect(() => {
    if (widget.text) return;
    const id = setTimeout(() => ref.current?.focus(), 60);
    return () => clearTimeout(id);
  }, [widget.text]);

  // Grow the widget's height to fit its text.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    const needed = el.scrollHeight / k;
    if (Math.abs(needed - widget.h) > 2) useBoard.getState().updateWidget(widget.id, { h: needed });
  }, [widget.text, widget.size, widget.w, widget.h, widget.id, k]);

  return (
    <textarea
      ref={ref}
      value={widget.text}
      readOnly={readOnly}
      rows={1}
      placeholder={t.text.placeholder}
      aria-label={t.tools.text}
      className="pointer-events-auto block w-full resize-none overflow-hidden bg-transparent outline-none placeholder:opacity-40 focus:bg-[color-mix(in_srgb,var(--sb-panel)_50%,transparent)]"
      style={{ fontSize: widget.size * k, lineHeight: 1.3, color: resolveColor(widget.color, theme), fontFamily: "var(--font-nunito), sans-serif" }}
      onChange={(e) => useBoard.getState().updateWidget(widget.id, { text: e.target.value })}
      onBlur={() => {
        if (!widget.text.trim()) useBoard.getState().removeWidgets([widget.id]);
      }}
    />
  );
}
