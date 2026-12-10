"use client";

import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { StepApi } from "../lesson-player";
import { Panel } from "../parts";
import { Tile } from "../tile";
import type { PicItem } from "./tap-step";

export type CountRound = {
  question: string;
  /** Things to count by tapping them; `target: false` marks the ones not to count. */
  items?: (PicItem & { target?: boolean })[];
  /** Or a picture to count on (e.g. tree rings). */
  figure?: ReactNode;
  answer: number;
};

/**
 * Counting 1–9. Tap the things one by one (each gets its number), then answer:
 * with a number, or — as the textbook asks — by drawing that many sticks in
 * the cells and pressing "Check".
 */
export function CountStep({
  rounds,
  sticks,
  check,
  fail,
  api,
}: {
  rounds: CountRound[];
  sticks?: boolean;
  check: string;
  fail: string;
  api: StepApi;
}) {
  const [at, setAt] = useState(0);
  const [order, setOrder] = useState<number[]>([]);
  const [drawn, setDrawn] = useState(0);
  const [wrong, setWrong] = useState({ i: -1, n: 0 });
  const [solved, setSolved] = useState(false);
  const r = rounds[at];

  const tapItem = (i: number) => {
    if (solved || order.includes(i)) return;
    if (r.items![i].target === false) {
      setWrong((w) => ({ i, n: w.n + 1 }));
      return api.fail(fail);
    }
    setOrder([...order, i]);
  };

  const answer = (n: number) => {
    if (solved) return;
    if (n !== r.answer) {
      setWrong((w) => ({ i: 100 + n, n: w.n + 1 }));
      return api.fail(fail);
    }
    if (at + 1 < rounds.length) {
      setAt(at + 1);
      setOrder([]);
      setDrawn(0);
      return;
    }
    setSolved(true);
    api.done();
  };

  return (
    <div className="mx-auto max-w-4xl">
      <Panel className="items-center gap-4 py-5 text-center sm:py-6">
        <p className="flex items-center gap-3 font-book text-xl font-black text-balance sm:text-2xl">
          {rounds.length > 1 && (
            <span className="shrink-0 rounded-full bg-book-sky px-2.5 py-0.5 text-sm text-book-sky-ink tabular-nums">
              {at + 1}/{rounds.length}
            </span>
          )}
          {r.question}
        </p>
        {r.figure}
        {r.items && (
          <div key={at} className="flex flex-wrap items-end justify-center gap-2 sm:gap-3">
            {r.items.map((item, i) => {
              const k = order.indexOf(i);
              return (
                <Tile
                  key={i}
                  label={item.label}
                  state={wrong.i === i ? "wrong" : "idle"}
                  shake={wrong.n}
                  onClick={() => tapItem(i)}
                  className={cn(item.className ?? "size-16 sm:size-20", k >= 0 && "border-book-orange")}
                >
                  {item.node}
                  {k >= 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-2.5 -right-2.5 grid size-7 place-items-center rounded-full bg-book-orange font-book text-sm font-black text-white"
                    >
                      {k + 1}
                    </motion.span>
                  )}
                </Tile>
              );
            })}
          </div>
        )}
      </Panel>

      {sticks ? (
        <div className="mt-6 flex flex-col items-center gap-4">
          <div className="grid grid-cols-9 overflow-hidden rounded-lg border-2 border-sky bg-white">
            {Array.from({ length: 9 }, (_, i) => (
              <button
                key={i}
                type="button"
                aria-label={String(i + 1)}
                onClick={() => !solved && setDrawn(i < drawn ? i : i + 1)}
                className="grid h-14 w-9 place-items-center border-sky/50 not-last:border-r-2 hover:bg-book-sky/40 sm:h-16 sm:w-12"
              >
                {i < drawn && <motion.span initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} className="h-9 w-1.5 rounded-full bg-ink sm:h-11" />}
              </button>
            ))}
          </div>
          <Button variant="game" size="game" disabled={!drawn || solved} onClick={() => answer(drawn)} className="w-full max-w-xs">
            {check}
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-5 gap-2 sm:grid-cols-9 sm:gap-3">
          {Array.from({ length: 9 }, (_, i) => (
            <Tile
              key={i}
              label={String(i + 1)}
              state={solved && i + 1 === r.answer ? "right" : wrong.i === 101 + i ? "wrong" : "idle"}
              shake={wrong.n}
              onClick={() => answer(i + 1)}
              className="h-14 font-book text-2xl font-black sm:h-16 sm:text-3xl"
            >
              {i + 1}
            </Tile>
          ))}
        </div>
      )}
    </div>
  );
}
