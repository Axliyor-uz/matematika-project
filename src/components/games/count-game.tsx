"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import type { CountRound } from "@/games/grade-1";
import { cheer } from "@/components/lesson/celebrate";
import { Panel } from "@/components/lesson/parts";
import { Picture } from "@/components/lesson/picture";
import { Tile } from "@/components/lesson/tile";
import { Prompt } from "./prompt";
import type { GameProps } from "./types";

/** Count the pictures (tapping each one numbers it), then tap the number. */
export function CountGame({ rounds, locale, play, progress, finish }: GameProps & { rounds: CountRound[] }) {
  const [i, setI] = useState(0);
  const [order, setOrder] = useState<number[]>([]);
  const [wrong, setWrong] = useState({ k: -1, n: 0 });
  const [missed, setMissed] = useState(false);
  const [solved, setSolved] = useState(false);
  const [right, setRight] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const r = rounds[i];

  useEffect(() => () => clearTimeout(timer.current), []);

  const tapThing = (k: number) => {
    if (solved || order.includes(k)) return;
    if (!r.scene[k].target) return setWrong((w) => ({ k, n: w.n + 1 }));
    setOrder([...order, k]);
  };

  const answer = (n: number) => {
    if (solved) return;
    if (n !== r.answer) {
      setWrong((w) => ({ k: 100 + n, n: w.n + 1 }));
      return setMissed(true);
    }
    const score = right + (missed ? 0 : 1);
    setSolved(true);
    setRight(score);
    progress(i + 1, rounds.length);
    cheer();
    timer.current = setTimeout(() => {
      if (i + 1 >= rounds.length) return finish(score, rounds.length);
      setI(i + 1);
      setOrder([]);
      setSolved(false);
      setMissed(false);
      setWrong((w) => ({ k: -1, n: w.n }));
    }, 1300);
  };

  return (
    <motion.div key={i} initial={{ opacity: 0, x: 32 }} animate={{ opacity: 1, x: 0 }} className="mx-auto my-auto w-full max-w-4xl">
      <Prompt text={r.say} locale={locale} label={play.say}>
        <Picture pic={r.icon} className="size-12 shrink-0 sm:size-14" />
      </Prompt>

      <Panel className="mt-5 flex-row flex-wrap items-center justify-center gap-2 py-5 sm:gap-3">
        {r.scene.map((s, k) => {
          const at = order.indexOf(k);
          return (
            <Tile
              key={k}
              label={String(k + 1)}
              state={wrong.k === k ? "wrong" : "idle"}
              shake={wrong.n}
              onClick={() => tapThing(k)}
              className={at >= 0 ? "size-16 border-book-orange sm:size-20" : "size-16 sm:size-20"}
            >
              <Picture pic={s.pic} className="size-full" />
              {at >= 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-2.5 -right-2.5 grid size-7 place-items-center rounded-full bg-book-orange font-book text-sm font-black text-white"
                >
                  {at + 1}
                </motion.span>
              )}
            </Tile>
          );
        })}
      </Panel>

      <div className="mt-6 grid grid-cols-5 gap-2 sm:grid-cols-9 sm:gap-3">
        {Array.from({ length: 9 }, (_, k) => (
          <Tile
            key={k}
            label={String(k + 1)}
            state={solved && k + 1 === r.answer ? "right" : wrong.k === 101 + k ? "wrong" : "idle"}
            shake={wrong.n}
            onClick={() => answer(k + 1)}
            className="h-14 font-book text-2xl font-black sm:h-16 sm:text-3xl"
          >
            {k + 1}
          </Tile>
        ))}
      </div>
    </motion.div>
  );
}
