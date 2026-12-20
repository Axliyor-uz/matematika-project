"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  use,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import NumberFlow from "@number-flow/react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowsInSimpleIcon,
  ArrowsOutSimpleIcon,
  HandTapIcon,
  PlayIcon,
  XIcon,
} from "@phosphor-icons/react";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/cn";
import { celebrate, cheer } from "./celebrate";
import { cheers, Emoji, type EmojiName } from "./emoji";
import { TaskBadge } from "./parts";
import { book, bookDeep } from "./places";

export type LessonLabels = Dictionary["lesson"];

export type StepApi = {
  /** Task solved. Shows the green feedback bar (optionally with a custom message). */
  done: (message?: string) => void;
  /** Wrong answer. Shows a short hint in the red feedback bar. */
  fail: (hint: string) => void;
};

export type LessonStep = {
  /** Task number as printed in the textbook; none for the unnumbered warm-up in a page's header. */
  task?: number;
  /** Sub-part of the task, e.g. "a" for a), b) … */
  part?: string;
  title: string;
  hint: string;
  success: string;
  render: (api: StepApi) => ReactNode;
};

type Feedback = { kind: "success" | "error"; text: string } | null;

const ease = [0.22, 1, 0.36, 1] as const;
const fill = (t: string, v: string | number) => t.replace("{n}", String(v));
/** "43 092" must never break across lines. */
const keepNumbers = (t: string) => book(t).replace(/(\d) (?=\d{3}\b)/g, "$1\u00A0");

/* ---------------------------------------------------------------------------
 * Fullscreen (browser API). Not available on iPhone Safari — the lesson is
 * already a full-window overlay there.
 * ------------------------------------------------------------------------ */

const subscribeFs = (cb: () => void) => {
  document.addEventListener("fullscreenchange", cb);
  return () => document.removeEventListener("fullscreenchange", cb);
};
const noop = () => () => {};

export function useFullscreen() {
  const on = useSyncExternalStore(subscribeFs, () => !!document.fullscreenElement, () => false);
  const supported = useSyncExternalStore(noop, () => !!document.fullscreenEnabled, () => false);
  const enter = () => document.documentElement.requestFullscreen?.().catch(() => {});
  const exit = () => (document.fullscreenElement ? document.exitFullscreen().catch(() => {}) : undefined);
  return { on, supported, enter, exit, toggle: () => (on ? exit() : enter()) };
}

/* ---------------------------------------------------------------------------
 * Embedded mode: the lesson sits inside a page (teacher area) instead of
 * covering the window, with a button that expands it to full screen.
 * ------------------------------------------------------------------------ */

const LessonEmbedContext = createContext(false);

/** Wrap a lesson to show it inside the page rather than as a full-window overlay. */
export function EmbeddedLesson({ children }: { children: ReactNode }) {
  return <LessonEmbedContext value={true}>{children}</LessonEmbedContext>;
}

/* ---------------------------------------------------------------------------
 * Player
 * ------------------------------------------------------------------------ */

export function LessonPlayer({
  eyebrow,
  title,
  bookPages,
  source,
  introEmoji = "abacus",
  backLabel,
  workbook,
  steps,
  labels: rawLabels,
  backHref,
}: {
  eyebrow: string;
  title: string;
  /** Textbook pages this lesson follows, e.g. "2–3". */
  bookPages?: string;
  /** Badge text on the start screen, overriding "Darslik · {bookPages}-bet". */
  source?: string;
  introEmoji?: EmojiName;
  /** Label of the finish screen's main button (default: back to topics). */
  backLabel?: string;
  /** Workbook tasks to do afterwards, e.g. "1–4". */
  workbook?: string;
  steps: LessonStep[];
  labels: LessonLabels;
  backHref: string;
}) {
  const router = useRouter();
  const labels = bookDeep(rawLabels);
  const fs = useFullscreen();
  const embedded = use(LessonEmbedContext);
  const [expanded, setExpanded] = useState(false);
  // Embedded: covers the window only while expanded (and, where the browser
  // allows it, in fullscreen: leaving it with Esc shrinks the lesson back).
  const overlay = !embedded || (fs.supported ? expanded && fs.on : expanded);
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [done, setDone] = useState<boolean[]>(() => steps.map(() => false));
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [run, setRun] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);

  const finished = index >= steps.length;
  const step = steps[index];
  const canNext = !finished && done[index];
  const progress = finished ? 100 : ((index + (done[index] ? 1 : 0)) / steps.length) * 100;

  // Always start from the beginning. Next.js keeps visited pages alive (hidden
  // with <Activity>), so reset everything when this page is hidden.
  useLayoutEffect(
    () => () => {
      setStarted(false);
      setIndex(0);
      setDone((d) => d.map(() => false));
      setFeedback(null);
      setRun((r) => r + 1);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    },
    [],
  );

  // A hint (red bar) disappears by itself after a moment.
  useEffect(() => {
    if (feedback?.kind !== "error") return;
    const t = setTimeout(() => setFeedback(null), 2600);
    return () => clearTimeout(t);
  }, [feedback]);

  const markDone = (i: number, message?: string) => {
    setDone((d) => d.map((v, j) => (j === i ? true : v)));
    setFeedback({ kind: "success", text: message ?? steps[i].success });
    cheer();
  };

  const showHint = (hint: string) => setFeedback({ kind: "error", text: hint });

  const go = (to: number) => {
    setFeedback(null);
    // Nothing is kept: going back means doing that step (and the ones after it) again.
    if (to < index) setDone((d) => d.map((v, j) => (j >= to ? false : v)));
    setDir(to > index ? 1 : -1);
    setIndex(to);
    scroller.current?.scrollTo({ top: 0, behavior: "smooth" });
    if (to >= steps.length) setTimeout(celebrate, 250);
  };

  const start = () => {
    if (fs.supported && !embedded) fs.enter();
    setStarted(true);
  };

  const restart = () => {
    setDone(steps.map(() => false));
    setRun((r) => r + 1);
    setIndex(0);
    setDir(-1);
    setFeedback(null);
  };

  const toggleExpanded = () => {
    if (overlay) {
      setExpanded(false);
      fs.exit();
    } else {
      setExpanded(true);
      if (fs.supported) fs.enter();
    }
  };
  const isFull = embedded ? overlay : fs.on;

  const leave = () => {
    fs.exit();
    router.push(backHref);
  };

  const cheerEmoji: EmojiName = cheers[index % cheers.length];
  const Stage = embedded ? "div" : "main";

  return (
    <div
      data-light-island={embedded ? "" : undefined}
      className={cn(
        "flex flex-col bg-book font-book text-ink",
        overlay
          ? "fixed inset-0 z-40"
          : "relative h-[calc(100dvh-9rem)] min-h-[34rem] overflow-hidden rounded-[1.75rem] shadow-card ring-1 ring-book-line lg:h-[calc(100dvh-10rem)]",
      )}
    >
      {/* Top bar */}
      <header className="shrink-0 px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="mx-auto flex max-w-4xl items-center gap-2.5 sm:gap-4">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="game-soft" size="game-icon" aria-label={labels.close}>
                <XIcon weight="bold" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-3xl p-6 font-book sm:max-w-md">
              <AlertDialogHeader className="items-center text-center">
                <Emoji name="thinkingFace" className="mb-1 size-16" />
                <AlertDialogTitle className="text-xl font-extrabold">{labels.exitTitle}</AlertDialogTitle>
                <AlertDialogDescription className="text-base">{labels.exitText}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <AlertDialogCancel variant="game" size="game" className="w-full">
                  {labels.exitStay}
                </AlertDialogCancel>
                <AlertDialogAction variant="game-soft" size="game" className="w-full" onClick={leave}>
                  {labels.exitLeave}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <Progress
            value={started ? progress : 0}
            aria-label={`${Math.min(index + 1, steps.length)}/${steps.length}`}
            className="h-4 flex-1 rounded-full bg-[#efe5cc] *:data-[slot=progress-indicator]:rounded-full *:data-[slot=progress-indicator]:bg-book-orange *:data-[slot=progress-indicator]:shadow-[inset_0_-4px_0_rgb(0_0_0/0.12),inset_0_4px_0_rgb(255_255_255/0.25)] *:data-[slot=progress-indicator]:duration-500 *:data-[slot=progress-indicator]:ease-out"
          />

          <span className="hidden w-12 text-right text-sm font-extrabold text-[#a19985] tabular-nums sm:block">
            <NumberFlow value={Math.min(index + 1, steps.length)} />/{steps.length}
          </span>

          {(embedded || fs.supported) && (
            <Button
              variant="game-soft"
              size="game-icon"
              onClick={embedded ? toggleExpanded : fs.toggle}
              aria-label={isFull ? labels.exitFullscreen : labels.fullscreen}
              title={isFull ? labels.exitFullscreen : labels.fullscreen}
            >
              {isFull ? <ArrowsInSimpleIcon weight="bold" /> : <ArrowsOutSimpleIcon weight="bold" />}
            </Button>
          )}
        </div>
      </header>

      {/* Stage */}
      <Stage id={embedded ? undefined : "main"} ref={scroller} className="flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto max-w-4xl px-4 pt-5 pb-10 sm:px-6 sm:pt-8">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div
              key={!started ? "intro" : finished ? `done-${run}` : `${index}-${run}`}
              custom={dir}
              variants={{
                enter: (d: number) => ({ opacity: 0, x: d * 48, scale: 0.99 }),
                center: { opacity: 1, x: 0, scale: 1 },
                exit: (d: number) => ({ opacity: 0, x: d * -48, scale: 0.99 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.32, ease }}
            >
              {!started ? (
                <Intro
                  eyebrow={book(eyebrow)}
                  title={book(title)}
                  source={source ? book(source) : fill(labels.bookPage, bookPages ?? "")}
                  emoji={introEmoji}
                  count={steps.length}
                  labels={labels}
                  onStart={start}
                />
              ) : finished ? (
                <Finish
                  labels={labels}
                  workbook={workbook}
                  backLabel={backLabel ? book(backLabel) : labels.toTopics}
                  onBack={leave}
                  onRestart={restart}
                />
              ) : (
                <>
                  <div className="flex items-start gap-3">
                    {step.task !== undefined && <TaskBadge n={step.task} />}
                    {step.part && (
                      <span className="mt-1 grid h-8 min-w-8 shrink-0 place-items-center rounded-full bg-book-sky px-2 text-base font-black text-book-sky-ink sm:mt-1.5">
                        {step.part})
                      </span>
                    )}
                    <h1 className="pt-0.5 text-[1.35rem] leading-snug font-extrabold text-balance sm:pt-0 sm:text-[1.75rem]">
                      {keepNumbers(step.title)}
                    </h1>
                  </div>
                  <p className={cn("mt-2 flex items-center gap-2 text-[15px] font-semibold text-ink-2 sm:text-base", step.task !== undefined && "pl-12 sm:pl-13")}>
                    <HandTapIcon size={20} weight="duotone" className="shrink-0 text-book-orange" />
                    {keepNumbers(step.hint)}
                  </p>

                  <div className="mt-6 sm:mt-8">{step.render({ done: (m) => markDone(index, m), fail: showHint })}</div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </Stage>

      {/* Feedback bar */}
      {started && !finished && (
        <motion.footer
          initial={false}
          animate={{
            backgroundColor:
              feedback?.kind === "success" ? "#e5f6e3" : feedback?.kind === "error" ? "#fdecec" : "#fff9ea",
          }}
          transition={{ duration: 0.25 }}
          className="shrink-0 border-t-2 border-book-line pb-[env(safe-area-inset-bottom)]"
        >
          <div className="mx-auto flex max-w-4xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-6 sm:px-6 sm:py-5">
            <div className={cn("min-h-12 flex-1 items-center", feedback ? "flex" : "hidden sm:flex")}>
              <AnimatePresence mode="wait" initial={false}>
                {feedback && (
                  <motion.div
                    key={feedback.kind + feedback.text}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="flex items-center gap-3"
                  >
                    <motion.span
                      initial={{ scale: 0, rotate: -25 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 420, damping: 14 }}
                      className="grid size-12 shrink-0 place-items-center rounded-full bg-white sm:size-14"
                    >
                      <Emoji
                        name={feedback.kind === "success" ? cheerEmoji : "thinkingFace"}
                        className="size-8 sm:size-9"
                      />
                    </motion.span>
                    <div className={feedback.kind === "success" ? "text-good-ink" : "text-bad-ink"}>
                      <p className="text-lg leading-tight font-black">
                        {feedback.kind === "success" ? labels.great : labels.oops}
                      </p>
                      <p className="mt-0.5 text-[15px] leading-snug font-semibold opacity-90">{keepNumbers(feedback.text)}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex gap-3">
              {index > 0 && (
                <Button
                  variant="game-soft"
                  size="game"
                  onClick={() => go(index - 1)}
                  aria-label={labels.back}
                  className="w-13 px-0 sm:w-14 sm:px-0"
                >
                  <ArrowLeftIcon weight="bold" />
                </Button>
              )}
              <Button
                variant={feedback?.kind === "success" ? "game-success" : "game"}
                size="game"
                disabled={!canNext}
                onClick={() => go(index + 1)}
                className="flex-1 sm:min-w-60"
              >
                {index === steps.length - 1 ? labels.finish : labels.next}
                <ArrowRightIcon weight="bold" />
              </Button>
            </div>
          </div>
        </motion.footer>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Intro & finish screens
 * ------------------------------------------------------------------------ */

function Intro({
  eyebrow,
  title,
  source,
  emoji,
  count,
  labels,
  onStart,
}: {
  eyebrow: string;
  title: string;
  source: string;
  emoji: EmojiName;
  count: number;
  labels: LessonLabels;
  onStart: () => void;
}) {
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center py-6 text-center">
      <motion.div
        initial={{ scale: 0.6, opacity: 0, rotate: -8 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 14 }}
        className="grid size-36 place-items-center rounded-[2.5rem] border-2 border-book-line bg-white shadow-[0_6px_0_var(--color-book-line)] sm:size-44"
      >
        <motion.span
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <Emoji name={emoji} className="size-24 sm:size-28" />
        </motion.span>
      </motion.div>

      <p className="mt-8 text-base font-extrabold tracking-wide text-book-orange uppercase">{eyebrow}</p>
      <h1 className="mt-1 text-3xl leading-tight font-black text-balance sm:text-[2.6rem]">{title}</h1>

      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Badge className="h-8 gap-1.5 rounded-full border-2 border-book-line bg-white px-3.5 text-sm font-bold text-ink-2">
          <Emoji name="openBook" className="size-5" />
          {source}
        </Badge>
        <Badge className="h-8 gap-1.5 rounded-full border-2 border-book-line bg-white px-3.5 text-sm font-bold text-ink-2">
          <Emoji name="lightBulb" className="size-5" />
          {fill(labels.tasks, count)}
        </Badge>
      </div>

      <Button variant="game" size="game" onClick={onStart} className="mt-10 w-full max-w-xs">
        <PlayIcon weight="fill" />
        {labels.start}
      </Button>
    </div>
  );
}

function Finish({
  labels,
  workbook,
  backLabel,
  onBack,
  onRestart,
}: {
  labels: LessonLabels;
  workbook?: string;
  backLabel: string;
  onBack: () => void;
  onRestart: () => void;
}) {
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center py-6 text-center">
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 12, delay: 0.1 }}
      >
        <motion.span
          className="block"
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
        >
          <Emoji name="trophy" className="size-32 sm:size-40" />
        </motion.span>
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.4, ease }}
        className="mt-6 text-4xl font-black text-book-orange"
      >
        {labels.doneTitle}
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.4, ease }}
        className="mt-2 text-lg font-semibold text-ink-2"
      >
        {labels.doneText}
      </motion.p>

      {workbook && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.4, ease }}
          className="mt-7 flex items-center gap-3 rounded-full bg-book-orange py-2 pr-2 pl-4 font-extrabold text-white shadow-[0_4px_0_var(--color-book-orange-deep)]"
        >
          <Emoji name="books" className="size-7" />
          {labels.workbook}
          <span className="rounded-full bg-white px-3 py-1 text-book-orange">{workbook}</span>
        </motion.div>
      )}

      <div className="mt-10 flex w-full max-w-md flex-col gap-3 sm:flex-row">
        <Button variant="game" size="game" onClick={onBack} className="w-full sm:w-auto sm:flex-1">
          {backLabel}
        </Button>
        <Button variant="game-soft" size="game" onClick={onRestart} className="w-full sm:w-auto sm:flex-1">
          {labels.restart}
        </Button>
      </div>
    </div>
  );
}
