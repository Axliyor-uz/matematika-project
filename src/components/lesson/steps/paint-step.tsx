"use client";

import { useState, type ReactNode } from "react";
import { PaintBrushIcon } from "@phosphor-icons/react";
import type { Color, Flat } from "@/games/grade-1/pic";
import { cn } from "@/lib/cn";
import type { StepApi } from "../lesson-player";
import { Panel } from "../parts";
import { palette, ShapeArt } from "../picture";
import { Tile } from "../tile";

/**
 * "Boʻyang": choose a paint, then tap a shape to paint it. Checked once every
 * shape has a colour; wrongly painted shapes shake and can be painted again.
 */
export function PaintStep({
  paints,
  targets,
  sample,
  beads,
  fail,
  api,
}: {
  paints: { color: Color; label: string }[];
  targets: { shape: Flat; want: Color; label: string }[];
  /** Shown above the shapes, e.g. the small coloured shapes to copy. */
  sample?: ReactNode;
  /** Draw the shapes as beads on a thread. */
  beads?: boolean;
  fail: string;
  api: StepApi;
}) {
  const [brush, setBrush] = useState(paints[0].color);
  const [painted, setPainted] = useState<(Color | null)[]>(() => targets.map(() => null));
  const [checked, setChecked] = useState(0);
  const [solved, setSolved] = useState(false);
  const full = painted.every(Boolean);

  const paint = (i: number) => {
    if (solved) return;
    const now = painted.map((c, j) => (j === i ? brush : c));
    setPainted(now);
    if (!now.every(Boolean)) return;
    if (now.every((c, j) => c === targets[j].want)) {
      setSolved(true);
      return api.done();
    }
    setChecked((n) => n + 1);
    api.fail(fail);
  };

  return (
    <div className="mx-auto max-w-4xl">
      <Panel className="items-center gap-5 py-6 sm:py-8">
        {sample}
        <div className={cn("relative flex flex-wrap items-center justify-center", beads ? "gap-1 sm:gap-2" : "gap-4 sm:gap-6")}>
          {beads && <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-ink-3" />}
          {targets.map((t, i) => {
            const bad = full && checked > 0 && painted[i] !== t.want;
            return (
              <Tile
                key={i}
                label={t.label}
                state={solved ? "right" : bad ? "wrong" : "idle"}
                shake={checked}
                onClick={() => paint(i)}
                className={cn(beads ? "size-11 rounded-full p-0.5 sm:size-16" : "size-24 sm:size-32", !bad && !solved && "border-transparent bg-transparent shadow-none")}
              >
                <ShapeArt shape={t.shape} color={painted[i] ?? "none"} className="size-full" />
              </Tile>
            );
          })}
        </div>
      </Panel>

      <div role="radiogroup" className="mt-6 flex flex-wrap justify-center gap-3">
        {paints.map((p) => (
          <button
            key={p.color}
            type="button"
            role="radio"
            aria-checked={brush === p.color}
            aria-label={p.label}
            onClick={() => setBrush(p.color)}
            className={cn(
              "grid size-14 place-items-center rounded-full border-4 transition-transform sm:size-16",
              brush === p.color ? "scale-110 border-ink" : "border-white shadow-[0_3px_0_var(--color-book-line)]",
            )}
            style={{ background: palette[p.color].base }}
          >
            {brush === p.color && <PaintBrushIcon weight="fill" className="size-6 text-white" />}
          </button>
        ))}
      </div>
    </div>
  );
}
