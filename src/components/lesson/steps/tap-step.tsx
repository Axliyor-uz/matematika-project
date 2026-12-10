"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { StepApi } from "../lesson-player";
import { Panel } from "../parts";
import { Tile } from "../tile";

export type PicItem = { node: ReactNode; label: string; className?: string };

export type Ask = {
  text: string;
  /** The item (or every item) to tap. */
  answer: number | number[];
  /** Drawn on the answer once found, e.g. a girl on her train car. */
  mark?: ReactNode;
};

/** "Find it": one prompt after another, each answered by tapping a picture. */
export function TapStep({
  items,
  asks,
  scene,
  layout = "flex flex-wrap items-end justify-center gap-3 sm:gap-4",
  tileClass = "size-24 sm:size-32",
  fail,
  api,
}: {
  items: PicItem[];
  asks: Ask[];
  /** Shown above the prompt (e.g. the pattern to continue). */
  scene?: ReactNode;
  layout?: string;
  tileClass?: string;
  fail: string;
  api: StepApi;
}) {
  const [at, setAt] = useState(0);
  const [got, setGot] = useState<number[]>([]);
  const [found, setFound] = useState<Record<number, number>>({});
  const [wrong, setWrong] = useState({ i: -1, n: 0 });
  const ask = asks[Math.min(at, asks.length - 1)];
  const answers = typeof ask.answer === "number" ? [ask.answer] : ask.answer;

  const tap = (i: number) => {
    if (at >= asks.length) return;
    if (!answers.includes(i)) {
      setWrong((w) => ({ i, n: w.n + 1 }));
      return api.fail(fail);
    }
    const now = [...got, i];
    setFound((f) => ({ ...f, [i]: at }));
    setWrong({ i: -1, n: wrong.n });
    if (now.length < answers.length) return setGot(now);
    setGot([]);
    setAt(at + 1);
    if (at + 1 === asks.length) api.done();
  };

  return (
    <div className="mx-auto max-w-4xl">
      <Panel className="items-center gap-4 py-5 text-center sm:py-6">
        {scene}
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={at}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="flex items-center gap-3 font-book text-xl font-black text-balance sm:text-2xl"
          >
            {asks.length > 1 && (
              <span className="shrink-0 rounded-full bg-book-sky px-2.5 py-0.5 text-sm text-book-sky-ink tabular-nums">
                {Math.min(at + 1, asks.length)}/{asks.length}
              </span>
            )}
            {ask.text}
          </motion.p>
        </AnimatePresence>
      </Panel>

      <div className={`mt-6 ${layout}`}>
        {items.map((item, i) => {
          const done = found[i] !== undefined;
          return (
            <Tile
              key={i}
              label={item.label}
              state={done ? "right" : wrong.i === i ? "wrong" : "idle"}
              shake={wrong.n}
              onClick={() => tap(i)}
              className={item.className ?? tileClass}
            >
              {item.node}
              {done && asks[found[i]].mark && (
                <span className="absolute -top-5 left-1/2 w-1/2 -translate-x-1/2">{asks[found[i]].mark}</span>
              )}
            </Tile>
          );
        })}
      </div>
    </div>
  );
}
