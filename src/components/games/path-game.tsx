"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowUUpLeftIcon, PlayIcon, TrashIcon } from "@phosphor-icons/react";
import { Icon } from "@iconify/react";
import type { IconifyIcon } from "@iconify/types";
// Microsoft Fluent Emoji (color), MIT — bundled per icon, no network requests.
import apple from "@iconify-icons/fluent-emoji/red-apple";
import bear from "@iconify-icons/fluent-emoji/bear";
import carrot from "@iconify-icons/fluent-emoji/carrot";
import cheese from "@iconify-icons/fluent-emoji/cheese-wedge";
import hedgehog from "@iconify-icons/fluent-emoji/hedgehog";
import honey from "@iconify-icons/fluent-emoji/honey-pot";
import mouse from "@iconify-icons/fluent-emoji/mouse-face";
import rabbit from "@iconify-icons/fluent-emoji/rabbit-face";
import rock from "@iconify-icons/fluent-emoji/rock";
import tree from "@iconify-icons/fluent-emoji/evergreen-tree";
import { steps, type Cell, type PathHero, type PathRound, type PathWords } from "@/games/grade-1";
import type { Dir } from "@/games/grade-1/pic";
import { cheer } from "@/components/lesson/celebrate";
import { Panel } from "@/components/lesson/parts";
import { Picture } from "@/components/lesson/picture";
import { Tile } from "@/components/lesson/tile";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { Prompt } from "./prompt";
import type { GameProps } from "./types";

const looks: Record<PathHero, [IconifyIcon, IconifyIcon]> = {
  rabbit: [rabbit, carrot],
  hedgehog: [hedgehog, apple],
  mouse: [mouse, cheese],
  bear: [bear, honey],
};

/** One step of the walk, in milliseconds. */
const PACE = 420;
const keys: Record<string, Dir> = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
/** The arrow pad, laid out like the arrow keys of a keyboard. */
const pad: [Dir, string][] = [
  ["up", "col-start-2"],
  ["left", "col-start-1 row-start-2"],
  ["down", "col-start-2 row-start-2"],
  ["right", "col-start-3 row-start-2"],
];

type Status = "build" | "walk" | "bump" | "short" | "done";

/**
 * "Show the way": the child lines up arrows, then presses "Go" and the animal
 * walks them one by one. A stone, a tree or the edge of the board stops it;
 * so does the end of the row. A round counts when the first walk is right.
 */
export function PathGame({ rounds, words, locale, play, progress, finish }: GameProps & { rounds: PathRound[]; words: PathWords }) {
  const [i, setI] = useState(0);
  const r = rounds[i];
  const [plan, setPlan] = useState<Dir[]>([]);
  const [at, setAt] = useState<Cell>(r.start);
  const [trail, setTrail] = useState<Cell[]>([]);
  /** The arrow being walked now (or the one that hit something). */
  const [step, setStep] = useState(-1);
  const [status, setStatus] = useState<Status>("build");
  const [bumps, setBumps] = useState(0);
  const [missed, setMissed] = useState(false);
  const [right, setRight] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => stop, []);

  const busy = status === "walk" || status === "done";

  /** Back to the start after a walk, so that the row can be changed. */
  const reset = () => {
    setAt(r.start);
    setTrail([]);
    setStep(-1);
    setStatus("build");
  };

  const add = (d: Dir) => {
    if (busy || plan.length >= r.max) return;
    reset();
    setPlan([...plan, d]);
  };
  const undo = () => {
    if (busy) return;
    reset();
    setPlan(plan.slice(0, -1));
  };
  const clear = () => {
    if (busy) return;
    reset();
    setPlan([]);
  };

  const go = () => {
    if (busy || !plan.length) return;
    stop();
    setStatus("walk");
    setAt(r.start);
    setTrail([r.start]);
    setStep(-1);

    const blocked = ([x, y]: Cell) => x < 0 || y < 0 || x >= r.cols || y >= r.rows || r.blocks.some((b) => b[0] === x && b[1] === y);
    let here = r.start;
    plan.forEach((d, k) => {
      timers.current.push(
        setTimeout(() => {
          const next: Cell = [here[0] + steps[d][0], here[1] + steps[d][1]];
          setStep(k);
          if (blocked(next)) {
            stop();
            setMissed(true);
            setBumps((n) => n + 1);
            return setStatus("bump");
          }
          here = next;
          setAt(next);
          setTrail((t) => [...t, next]);
          if (next[0] === r.goal[0] && next[1] === r.goal[1]) {
            stop();
            const score = right + (missed ? 0 : 1);
            setStatus("done");
            setRight(score);
            progress(i + 1, rounds.length);
            cheer();
            timers.current.push(
              setTimeout(() => {
                if (i + 1 >= rounds.length) return finish(score, rounds.length);
                const n = rounds[i + 1];
                setI(i + 1);
                setPlan([]);
                setAt(n.start);
                setTrail([]);
                setStep(-1);
                setMissed(false);
                setStatus("build");
              }, 1500),
            );
            return;
          }
          if (k === plan.length - 1) {
            setMissed(true);
            setStatus("short");
          }
        }, PACE * (k + 1)),
      );
    });
  };

  // The arrow keys build the row; Enter lets the animal walk.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (keys[e.key]) {
        e.preventDefault();
        add(keys[e.key]);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        undo();
      } else if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        go();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const [heroIcon, foodIcon] = looks[r.hero];
  const has = (list: Cell[], x: number, y: number) => list.some((c) => c[0] === x && c[1] === y);
  const message =
    status === "done" ? <span className="text-good-ink">{play.good[i % play.good.length]}</span>
    : status === "bump" ? <span className="text-bad-ink">{words.bump}</span>
    : status === "short" ? <span className="text-bad-ink">{words.short}</span>
    : !plan.length ? <span className="text-ink-3">{words.empty}</span>
    : null;

  return (
    <motion.div key={i} initial={{ opacity: 0, x: 32 }} animate={{ opacity: 1, x: 0 }} className="mx-auto my-auto w-full max-w-4xl">
      <Prompt text={r.say} locale={locale} label={play.say} />

      <div className="mt-5 flex flex-col items-center gap-5 md:flex-row md:items-start md:justify-center md:gap-8">
        {/* The board */}
        <Panel className="w-full max-w-md shrink-0 p-2.5 sm:p-3">
          <div
            className="grid gap-1.5 sm:gap-2"
            style={{
              gridTemplateColumns: `repeat(${r.cols}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${r.rows}, minmax(0, 1fr))`,
              aspectRatio: `${r.cols} / ${r.rows}`,
            }}
          >
            {Array.from({ length: r.rows * r.cols }, (_, k) => {
              const x = k % r.cols;
              const y = Math.floor(k / r.cols);
              const block = has(r.blocks, x, y);
              const start = r.start[0] === x && r.start[1] === y;
              const goal = r.goal[0] === x && r.goal[1] === y;
              return (
                <div
                  key={k}
                  style={{ gridColumn: x + 1, gridRow: y + 1 }}
                  className={cn(
                    "relative grid place-items-center rounded-xl border-2",
                    block ? "border-transparent bg-[#efe8d6]" : "border-book-line bg-paper",
                    goal && "border-dashed border-book-orange",
                  )}
                >
                  {block && <Icon icon={(x + y) % 2 ? tree : rock} aria-hidden="true" className="size-[72%]" />}
                  {goal && (
                    <motion.span
                      animate={status === "done" ? { scale: [1, 1.25, 0], opacity: [1, 1, 0] } : { scale: 1, opacity: 1 }}
                      transition={{ duration: 0.6 }}
                      className="grid size-full place-items-center"
                    >
                      <Icon icon={foodIcon} aria-hidden="true" className="size-[62%]" />
                    </motion.span>
                  )}
                  {start && !goal && <span className="absolute size-2.5 rounded-full bg-book-line" />}
                  {!start && !goal && has(trail, x, y) && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute size-2.5 rounded-full bg-book-orange/70" />
                  )}
                </div>
              );
            })}

            {/* The animal stands in its cell and walks from cell to cell. */}
            <motion.div
              aria-hidden="true"
              layout
              className="pointer-events-none z-10 grid place-items-center"
              style={{ gridColumn: at[0] + 1, gridRow: at[1] + 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
            >
              <motion.span
                key={status === "bump" ? `b${bumps}` : "h"}
                animate={status === "bump" ? { x: [0, -7, 7, -4, 4, 0], rotate: [0, -8, 8, 0] } : status === "done" ? { y: [0, -14, 0, -8, 0] } : undefined}
                transition={{ duration: status === "done" ? 0.7 : 0.45 }}
                className="grid size-full place-items-center"
              >
                <Icon icon={heroIcon} className="size-[70%] drop-shadow-[0_3px_0_rgba(0,0,0,0.12)]" />
              </motion.span>
            </motion.div>
          </div>
        </Panel>

        {/* The row of arrows and the buttons */}
        <div className="flex w-full max-w-md flex-col items-center gap-4 md:w-80">
          <Panel className="w-full flex-row items-center gap-2 p-2.5 sm:p-3">
            <ol className="flex min-h-12 flex-1 flex-wrap items-center gap-1.5" aria-live="polite">
              {plan.map((d, k) => (
                <motion.li
                  key={k}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  aria-label={words.dirs[d]}
                  className={cn(
                    "grid size-10 place-items-center rounded-lg border-2 bg-white transition-colors sm:size-11",
                    step === k && status === "bump" ? "border-bad bg-bad-soft"
                    : step === k ? "border-book-orange bg-[#fff1e5]"
                    : step > k || status === "done" ? "border-good/60 bg-good-soft"
                    : "border-book-line",
                  )}
                >
                  <Picture pic={{ kind: "arrow", dir: d }} className="size-7" />
                </motion.li>
              ))}
              {plan.length < r.max && !busy && (
                <li aria-hidden="true" className="size-10 rounded-lg border-2 border-dashed border-book-line sm:size-11" />
              )}
            </ol>
            <div className="flex shrink-0 flex-col gap-1.5">
              <Button variant="game-soft" size="game-icon" onClick={undo} disabled={busy || !plan.length} aria-label={words.undo}>
                <ArrowUUpLeftIcon weight="bold" />
              </Button>
              <Button variant="game-soft" size="game-icon" onClick={clear} disabled={busy || !plan.length} aria-label={words.clear}>
                <TrashIcon weight="bold" />
              </Button>
            </div>
          </Panel>

          <div className="grid grid-cols-3 grid-rows-2 gap-2">
            {pad.map(([d, place]) => (
              <Tile
                key={d}
                label={words.dirs[d]}
                onClick={busy || plan.length >= r.max ? undefined : () => add(d)}
                className={cn("h-22 w-22 content-center gap-0.5 sm:h-24 sm:w-24", place)}
              >
                <Picture pic={{ kind: "arrow", dir: d }} className="size-10 sm:size-12" />
                <span className="font-book text-sm leading-none font-extrabold text-ink-2 sm:text-base">{words.dirs[d]}</span>
              </Tile>
            ))}
          </div>

          <Button variant="game" size="game" onClick={go} disabled={busy || !plan.length} className="w-full max-w-xs">
            <PlayIcon weight="fill" />
            {words.go}
          </Button>
        </div>
      </div>

      <div role="status" className="mt-5 min-h-8 text-center font-book text-lg font-extrabold">
        {message}
      </div>
    </motion.div>
  );
}
