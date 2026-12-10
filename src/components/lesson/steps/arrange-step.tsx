"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import type { StepApi } from "../lesson-player";
import { Panel } from "../parts";
import { Tile } from "../tile";
import type { PicItem } from "./tap-step";

/**
 * Put pictures in order — from the biggest to the smallest, in story order,
 * or left to right. Tap them one by one; each moves into the next free place.
 */
export function ArrangeStep({
  items,
  order,
  first,
  last,
  tileClass = "size-20 sm:size-28",
  fail,
  api,
}: {
  /** In the (mixed) order they are shown in. */
  items: PicItem[];
  /** Item indices in the right order. */
  order: number[];
  /** Words under the first and the last place, e.g. "eng katta" … "eng kichik". */
  first?: string;
  last?: string;
  tileClass?: string;
  fail: string;
  api: StepApi;
}) {
  const [placed, setPlaced] = useState(0);
  const [wrong, setWrong] = useState({ i: -1, n: 0 });
  const used = order.slice(0, placed);

  const tap = (i: number) => {
    if (used.includes(i)) return;
    if (order[placed] !== i) {
      setWrong((w) => ({ i, n: w.n + 1 }));
      return api.fail(fail);
    }
    setWrong((w) => ({ i: -1, n: w.n }));
    setPlaced(placed + 1);
    if (placed + 1 === order.length) api.done();
  };

  return (
    <div className="mx-auto max-w-4xl">
      <Panel className="items-center py-5 sm:py-6">
        <ol className="flex flex-wrap items-end justify-center gap-2 sm:gap-3">
          {order.map((i, k) => (
            <li key={k} className="flex flex-col items-center gap-1.5">
              <span
                className={cn(
                  "grid place-items-center rounded-2xl border-2 border-dashed border-book-line p-1.5 sm:p-2.5",
                  tileClass,
                  k < placed && "border-solid border-good bg-good-soft",
                )}
              >
                {k < placed && (
                  <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="grid size-full place-items-center">
                    {items[i].node}
                  </motion.span>
                )}
              </span>
              <span className="min-h-5 text-xs font-extrabold text-ink-3 sm:text-sm">
                {!first ? k + 1 : k === 0 ? first : k === order.length - 1 ? last : ""}
              </span>
            </li>
          ))}
        </ol>
      </Panel>

      <div className="mt-6 flex flex-wrap items-end justify-center gap-3 sm:gap-4">
        {items.map((item, i) => (
          <Tile
            key={i}
            label={item.label}
            state={used.includes(i) ? "dim" : wrong.i === i ? "wrong" : "idle"}
            shake={wrong.n}
            onClick={() => tap(i)}
            className={item.className ?? tileClass}
          >
            {used.includes(i) ? null : item.node}
          </Tile>
        ))}
      </div>
    </div>
  );
}
