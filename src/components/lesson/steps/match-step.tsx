"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import type { StepApi } from "../lesson-player";
import { Panel } from "../parts";
import { Tile } from "../tile";
import type { PicItem } from "./tap-step";

/**
 * "Connect each picture with its shape" — or "put each thing into its group":
 * the pictures come one at a time; the learner taps the choice it belongs to.
 * Matched pictures gather under their choice.
 */
export function MatchStep({
  items,
  choices,
  question,
  fail,
  api,
}: {
  /** `thumb`: a small copy shown under the choice once matched. */
  items: (PicItem & { answer: number; thumb?: ReactNode })[];
  choices: PicItem[];
  question?: string;
  fail: string;
  api: StepApi;
}) {
  const [at, setAt] = useState(0);
  const [wrong, setWrong] = useState({ i: -1, n: 0 });
  const item = items[at];

  const pick = (k: number) => {
    if (!item) return;
    if (k !== item.answer) {
      setWrong((w) => ({ i: k, n: w.n + 1 }));
      return api.fail(fail);
    }
    setWrong((w) => ({ i: -1, n: w.n }));
    setAt(at + 1);
    if (at + 1 === items.length) api.done();
  };

  return (
    <div className="mx-auto max-w-4xl">
      <Panel className="min-h-48 items-center justify-center gap-3 py-5 text-center sm:min-h-56">
        <AnimatePresence mode="wait" initial={false}>
          {item ? (
            <motion.div
              key={at}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.6 }}
              className="flex flex-col items-center gap-3"
            >
              <div className={cn("flex items-center justify-center", item.className ?? "h-28 sm:h-36")} aria-label={item.label} role="img">
                {item.node}
              </div>
              {question && <p className="font-book text-lg font-black sm:text-xl">{question}</p>}
            </motion.div>
          ) : null}
        </AnimatePresence>
        <p className="text-sm font-extrabold text-ink-3 tabular-nums">
          {Math.min(at + 1, items.length)}/{items.length}
        </p>
      </Panel>

      <div className={cn("mt-6 grid gap-3 sm:gap-4", choices.length === 2 ? "grid-cols-2" : "grid-cols-3")}>
        {choices.map((choice, k) => (
          <div key={k} className="flex flex-col items-center gap-2">
            <Tile
              label={choice.label}
              state={wrong.i === k ? "wrong" : "idle"}
              shake={wrong.n}
              onClick={item ? () => pick(k) : undefined}
              className={cn("w-full", choice.className ?? "h-28 sm:h-36")}
            >
              {choice.node}
            </Tile>
            <div className="flex min-h-10 flex-wrap justify-center gap-1">
              {items.slice(0, at).map((done, j) =>
                done.answer === k ? (
                  <motion.span key={j} initial={{ scale: 0 }} animate={{ scale: 1 }} className="grid size-10 place-items-center rounded-xl bg-good-soft ring-2 ring-good">
                    {done.thumb ?? <CheckIcon weight="bold" className="size-5 text-good-deep" />}
                  </motion.span>
                ) : null,
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
