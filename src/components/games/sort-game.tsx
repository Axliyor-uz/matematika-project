"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Bin, SortRound } from "@/games/grade-1";
import type { Pic } from "@/games/grade-1/pic";
import { cheer } from "@/components/lesson/celebrate";
import { Panel } from "@/components/lesson/parts";
import { Picture } from "@/components/lesson/picture";
import { Tile } from "@/components/lesson/tile";
import { cn } from "@/lib/cn";
import { Prompt } from "./prompt";
import type { GameProps } from "./types";

const itemBox = (pic: Pic) =>
  pic.kind === "ribbon" ? "h-14 w-64 sm:h-16 sm:w-96" : pic.kind === "tower" ? "h-36 w-20 sm:h-44 sm:w-24" : "size-28 sm:size-36";

/** Where a basket stands when the baskets surround the picture (left, right, top, bottom). */
const cell = { left: "col-start-1 row-start-2", right: "col-start-3 row-start-2", top: "col-start-2 row-start-1", bottom: "col-start-2 row-start-3" };

/** Put each picture into its basket. Rounds sort by a different rule each time. */
export function SortGame({ rounds, locale, play, progress, finish }: GameProps & { rounds: SortRound[] }) {
  const [r, setR] = useState(0);
  const [j, setJ] = useState(0);
  const [wrong, setWrong] = useState({ b: -1, n: 0 });
  const [missed, setMissed] = useState(false);
  const [right, setRight] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const round = rounds[r];
  const item = round.items[j];
  const total = rounds.reduce((n, x) => n + x.items.length, 0);
  const before = rounds.slice(0, r).reduce((n, x) => n + x.items.length, 0);
  const around = round.bins.every((b) => b.place);

  useEffect(() => () => clearTimeout(timer.current), []);

  const drop = (b: number) => {
    if (!item) return;
    if (b !== item.bin) {
      setWrong((w) => ({ b, n: w.n + 1 }));
      return setMissed(true);
    }
    const score = right + (missed ? 0 : 1);
    setRight(score);
    setMissed(false);
    setWrong((w) => ({ b: -1, n: w.n }));
    setJ(j + 1);
    progress(before + j + 1, total);
    if (j + 1 < round.items.length) return;
    cheer();
    timer.current = setTimeout(() => {
      if (r + 1 >= rounds.length) return finish(score, total);
      setR(r + 1);
      setJ(0);
    }, 1400);
  };

  const basket = (bin: Bin, b: number) => (
    <div key={b} className={cn("flex flex-col items-center gap-2", around && bin.place && cell[bin.place])}>
      <Tile
        label={bin.label}
        state={wrong.b === b ? "wrong" : "idle"}
        shake={wrong.n}
        onClick={item ? () => drop(b) : undefined}
        className={cn("w-full gap-1", around ? "min-h-20 min-w-24 px-3 sm:min-w-32" : "min-h-28 sm:min-h-32")}
      >
        {bin.pic && <Picture pic={bin.pic} className={bin.pic.kind === "ribbon" ? "h-8 w-full" : "size-12 sm:size-16"} />}
        <span className="font-book text-lg font-black sm:text-xl">{bin.label}</span>
      </Tile>
      {!around && (
        <div className="flex min-h-9 flex-wrap justify-center gap-1">
          {round.items.slice(0, j).map((x, k) =>
            x.bin === b ? (
              <motion.span key={k} initial={{ scale: 0 }} animate={{ scale: 1 }} className="grid size-9 place-items-center rounded-lg bg-good-soft p-1 ring-2 ring-good">
                <Picture pic={x.pic} className="size-full" />
              </motion.span>
            ) : null,
          )}
        </div>
      )}
    </div>
  );

  const current = (
    <div className={cn("grid place-items-center", around ? "col-start-2 row-start-2 size-32 sm:size-44" : "min-h-40 sm:min-h-48")}>
      <AnimatePresence mode="wait">
        {item ? (
          <motion.div key={`${r}-${j}`} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0, y: 40 }} transition={{ duration: 0.25 }}>
            <Picture pic={item.pic} className={around ? "size-24 sm:size-32" : itemBox(item.pic)} />
          </motion.div>
        ) : (
          <motion.p key="done" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="font-book text-2xl font-black text-good-ink">
            {play.good[r % play.good.length]}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="mx-auto my-auto w-full max-w-4xl">
      <Prompt text={round.say} locale={locale} label={play.say} />
      <p className="mt-2 text-center text-sm font-extrabold text-ink-3 tabular-nums">
        {Math.min(j + 1, round.items.length)}/{round.items.length}
      </p>

      {around ? (
        <div className="mt-4 grid grid-cols-[1fr_auto_1fr] grid-rows-[auto_auto_auto] items-center justify-items-center gap-3">
          {current}
          {round.bins.map(basket)}
        </div>
      ) : (
        <>
          <Panel className="mt-4 items-center justify-center">{current}</Panel>
          <div className={cn("mt-6 grid gap-3 sm:gap-5", round.bins.length === 2 ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4")}>{round.bins.map(basket)}</div>
        </>
      )}
    </div>
  );
}
