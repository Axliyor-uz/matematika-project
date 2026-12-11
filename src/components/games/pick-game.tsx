"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import type { PickRound } from "@/games/grade-1";
import type { Pic } from "@/games/grade-1/pic";
import { cheer } from "@/components/lesson/celebrate";
import { Panel } from "@/components/lesson/parts";
import { Picture } from "@/components/lesson/picture";
import { Tile } from "@/components/lesson/tile";
import { cn } from "@/lib/cn";
import { Prompt } from "./prompt";
import type { GameProps } from "./types";

/** One size for the pattern and its choices, so that sizes can be compared. */
const rowPic = "size-11 sm:size-16";

/** How big a choice is drawn, by what it shows and where it stands. */
function boxOf(pic: Pic, layout: PickRound["layout"]) {
  if (pic.kind === "ribbon") return "h-14 w-full px-3 sm:h-16";
  if (layout === "row" || layout === "grid") return pic.kind === "car" ? "w-full p-0.5 sm:p-1.5" : "aspect-square w-full";
  if (layout === "column") return "mx-auto size-20 sm:size-24";
  if (pic.kind === "tower" || pic.kind === "tree") return "h-44 w-20 sm:h-56 sm:w-28";
  return "size-24 sm:size-36";
}

/**
 * Tap the right picture. The same game is "Find it", "Which is the odd one?"
 * and "What comes next?" — only the rounds differ. A round counts when it is
 * solved at the first try; after a mistake the child simply tries again.
 */
export function PickGame({ rounds, locale, play, progress, finish }: GameProps & { rounds: PickRound[] }) {
  const [i, setI] = useState(0);
  const [wrong, setWrong] = useState({ k: -1, n: 0 });
  const [missed, setMissed] = useState(false);
  const [solved, setSolved] = useState(false);
  const [right, setRight] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const r = rounds[i];

  useEffect(() => () => clearTimeout(timer.current), []);

  const tap = (k: number) => {
    if (solved) return;
    if (k !== r.answer) {
      setWrong((w) => ({ k, n: w.n + 1 }));
      return setMissed(true);
    }
    const score = right + (missed ? 0 : 1);
    setSolved(true);
    setRight(score);
    progress(i + 1, rounds.length);
    cheer();
    timer.current = setTimeout(
      () => {
        if (i + 1 >= rounds.length) return finish(score, rounds.length);
        setI(i + 1);
        setSolved(false);
        setMissed(false);
        setWrong((w) => ({ k: -1, n: w.n }));
      },
      r.why ? 2200 : 1200,
    );
  };

  const layout = r.layout;
  return (
    <motion.div key={i} initial={{ opacity: 0, x: 32 }} animate={{ opacity: 1, x: 0 }} className="mx-auto my-auto w-full max-w-4xl">
      <Prompt text={r.say} locale={locale} label={play.say} />

      {r.row && (
        <Panel className="mt-5 flex-row flex-wrap items-center justify-center gap-2 py-4 sm:gap-3">
          {r.row.map((p, k) => (
            <Picture key={k} pic={p} className={rowPic} />
          ))}
          <span className="grid size-11 place-items-center rounded-2xl border-2 border-dashed border-book-orange font-book text-3xl font-black text-book-orange sm:size-16">
            {solved ? <Picture pic={r.options[r.answer]} className="size-full" /> : "?"}
          </span>
        </Panel>
      )}

      {r.ends && (
        <div className="mt-6 flex justify-between font-book text-base font-extrabold text-ink-3 sm:text-lg">
          <span>← {r.ends[0]}</span>
          <span>{r.ends[1]} →</span>
        </div>
      )}

      <div
        className={cn(
          r.ends ? "mt-2" : "mt-6",
          layout === "row" && "grid items-end gap-1.5 sm:gap-3",
          layout === "column" && "mx-auto flex max-w-2xl flex-col gap-3",
          layout === "grid" && "mx-auto grid max-w-md grid-cols-2 gap-3 sm:gap-4",
          !layout && "flex flex-wrap items-end justify-center gap-3 sm:gap-5",
        )}
        style={layout === "row" ? { gridTemplateColumns: `repeat(${r.options.length}, minmax(0, 1fr))` } : undefined}
      >
        {r.options.map((p, k) => (
          <Tile
            key={k}
            label={String(k + 1)}
            state={solved ? (k === r.answer ? "right" : "dim") : wrong.k === k ? "wrong" : "idle"}
            shake={wrong.n}
            onClick={() => tap(k)}
            className={r.row ? "p-3 sm:p-4" : boxOf(p, layout)}
          >
            <Picture pic={p} className={r.row ? rowPic : p.kind === "car" ? "w-full" : "size-full"} />
          </Tile>
        ))}
      </div>

      <div role="status" className="mt-5 min-h-8 text-center font-book text-lg font-extrabold">
        {solved ? <span className="text-good-ink">{r.why ?? play.good[i % play.good.length]}</span> : wrong.k >= 0 && <span className="text-bad-ink">{play.tryIt}</span>}
      </div>
    </motion.div>
  );
}
