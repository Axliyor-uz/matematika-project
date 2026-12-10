"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { shuffle } from "@/games/core";
import type { Pic } from "@/games/grade-1/pic";
import { cheer } from "@/components/lesson/celebrate";
import { Emoji } from "@/components/lesson/emoji";
import { Picture } from "@/components/lesson/picture";
import { cn } from "@/lib/cn";
import type { GameProps } from "./types";

type Card = { pair: number; pic: Pic };

/** Picture memory: open two cards; they stay open when they belong together. */
export function PairsGame({ pairs, play, progress, finish }: GameProps & { pairs: [Pic, Pic][] }) {
  // Dealt once, when the game is started by a tap.
  const [cards] = useState<Card[]>(() => shuffle(pairs.flatMap(([a, b], pair) => [{ pair, pic: a }, { pair, pic: b }])));
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const flip = (k: number) => {
    if (open.length >= 2 || open.includes(k) || found.includes(cards[k].pair)) return;
    const now = [...open, k];
    setOpen(now);
    if (now.length < 2) return;
    const turns = moves + 1;
    setMoves(turns);
    const match = cards[now[0]].pair === cards[k].pair;
    timer.current = setTimeout(
      () => {
        setOpen([]);
        if (!match) return;
        const all = [...found, cards[k].pair];
        setFound(all);
        progress(all.length, pairs.length);
        cheer();
        // Every turn beyond one per pair, plus a little room for luck, costs a point.
        if (all.length === pairs.length)
          timer.current = setTimeout(() => finish(Math.max(1, pairs.length - Math.max(0, turns - pairs.length * 2)), pairs.length), 900);
      },
      match ? 550 : 1300,
    );
  };

  return (
    <div className="mx-auto my-auto w-full max-w-3xl">
      <p className="text-center font-book text-xl font-black sm:text-2xl">
        {play.games.pairs.text}
        <span className="ml-2 rounded-full bg-book-sky px-3 py-1 align-middle text-sm text-book-sky-ink tabular-nums">
          {play.moves}: {moves}
        </span>
      </p>
      <div className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3.5">
        {cards.map((card, k) => {
          const done = found.includes(card.pair);
          const up = done || open.includes(k);
          return (
            <motion.button
              key={k}
              type="button"
              onClick={() => flip(k)}
              aria-label={`${k + 1}`}
              animate={{ rotateY: up ? 0 : 180 }}
              transition={{ duration: 0.3 }}
              className={cn(
                "grid aspect-square place-items-center rounded-2xl border-2 p-3 shadow-[0_4px_0_var(--color-book-line)]",
                up ? "border-book-line bg-white" : "border-book-orange-deep bg-book-orange",
                done && "border-good bg-good-soft shadow-[0_4px_0_var(--color-good-deep)]",
              )}
            >
              {up ? (
                <Picture pic={card.pic} className="size-full" />
              ) : (
                <span style={{ transform: "rotateY(180deg)" }}>
                  <Emoji name="glowingStar" className="size-10" />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
