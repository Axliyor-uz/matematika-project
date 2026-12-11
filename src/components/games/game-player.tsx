"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowsInSimpleIcon, ArrowsOutSimpleIcon, PlayIcon, XIcon } from "@phosphor-icons/react";
import { buildDeck, gameName, lessonFor, type Deck, type GameId } from "@/games";
import type { Lesson } from "@/games/core";
import type { Locale } from "@/i18n/config";
import { useFullscreen, type LessonLabels } from "@/components/lesson/lesson-player";
import { Button } from "@/components/ui/button";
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
import { celebrate } from "@/components/lesson/celebrate";
import { Emoji, type EmojiName } from "@/components/lesson/emoji";
import { book, bookDeep } from "@/components/lesson/places";
import { cn } from "@/lib/cn";
import { StarQuiz } from "./star-quiz";
import { QuizShow } from "./quiz-show";
import { DeliveryGame } from "./delivery";
import { MemoryGame } from "./memory";
import { BalloonGame } from "./balloons";
import { DetectiveGame } from "./detective";
import { Rich } from "./rich";
import { WriteGame } from "./write";
import { BlocksGame } from "./blocks";
import type { GameProps, PlayLabels } from "./types";

// Grade 1 picture games, loaded only when one is played (they bring their pictures with them).
const PickGame = dynamic(() => import("./pick-game").then((m) => m.PickGame));
const SortGame = dynamic(() => import("./sort-game").then((m) => m.SortGame));
const CountGame = dynamic(() => import("./count-game").then((m) => m.CountGame));
const PairsGame = dynamic(() => import("./pairs-game").then((m) => m.PairsGame));
const PathGame = dynamic(() => import("./path-game").then((m) => m.PathGame));

const emoji: Record<GameId, EmojiName> = {
  blocks: "books",
  star: "glowingStar",
  show: "trophy",
  delivery: "abacus",
  memory: "sparkles",
  balloons: "partyPopper",
  detective: "lightBulb",
  find: "pointer",
  odd: "thinkingFace",
  next: "sparkles",
  sort: "books",
  count: "abacus",
  pairs: "starStruck",
  path: "rabbitFace",
};

type Result = { right: number; total: number; points?: number };

/** Full-screen frame of every game: start screen, progress bar, result. */
export function GamePlayer({
  game,
  grade,
  slug,
  topic,
  locale,
  backHref,
  labels: rawLabels,
  play: rawPlay,
}: {
  game: GameId;
  grade: number;
  slug: string;
  topic: string;
  locale: Locale;
  backHref: string;
  labels: LessonLabels;
  play: PlayLabels;
}) {
  const router = useRouter();
  const labels = bookDeep(rawLabels);
  const play = bookDeep(rawPlay);
  const [deck, setDeck] = useState<Deck | null>(null);
  const [round, setRound] = useState(0);
  const [step, setStep] = useState({ done: 0, total: 0 });
  const done = step.total ? (step.done / step.total) * 100 : 0;
  const fs = useFullscreen();
  const [result, setResult] = useState<Result | null>(null);
  const [learning, setLearning] = useState(false);
  const scroller = useRef<HTMLElement>(null);
  const name = play.games[gameName(grade, slug, game)];

  const reset = () => {
    setDeck(null);
    setResult(null);
    setStep({ done: 0, total: 0 });
    setLearning(false);
  };
  // Next.js keeps visited pages alive (hidden with <Activity>): start over each visit.
  useLayoutEffect(
    () => () => {
      reset();
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    },
    [],
  );

  const start = () => {
    reset();
    setRound((r) => r + 1);
    const dealt = buildDeck(game, grade, slug, locale);
    // Show "0/15" from the first question on.
    const total =
      dealt.game === "star" || dealt.game === "show" ? dealt.questions.length
      : dealt.game === "delivery" || dealt.game === "find" || dealt.game === "odd" || dealt.game === "next" || dealt.game === "count" || dealt.game === "path" ? dealt.rounds.length
      : dealt.game === "sort" ? dealt.rounds.reduce((n, r) => n + r.items.length, 0)
      : dealt.game === "detective" ? dealt.claims.length
      : 0;
    setStep({ done: 0, total });
    setDeck(dealt);
  };

  const props: GameProps = {
    locale,
    play,
    next: labels.next,
    check: labels.check,
    progress: (n, total) => setStep({ done: n, total }),
    finish: (right, total, points) => {
      setResult({ right, total, points });
      scroller.current?.scrollTo({ top: 0 });
      if (right / total >= 0.6) setTimeout(celebrate, 200);
    },
  };

  const leave = () => {
    fs.exit();
    router.push(backHref);
  };
  const playing = deck && !result;
  const leaveButton = (
    <Button variant="game-soft" size="game-icon" aria-label={labels.close} onClick={playing ? undefined : leave}>
      <XIcon weight="bold" />
    </Button>
  );

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-book font-book text-ink">
      <header className="shrink-0 px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="mx-auto flex max-w-6xl items-center gap-3 sm:gap-4">
          {playing ? (
            <AlertDialog>
              <AlertDialogTrigger asChild>{leaveButton}</AlertDialogTrigger>
              <AlertDialogContent className="rounded-3xl p-6 font-book sm:max-w-md">
                <AlertDialogHeader className="items-center text-center">
                  <Emoji name="thinkingFace" className="mb-1 size-16" />
                  <AlertDialogTitle className="text-xl font-extrabold">{labels.exitTitle}</AlertDialogTitle>
                  <AlertDialogDescription className="text-base">{labels.exitText}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <AlertDialogCancel variant="game" size="game" className="w-full">{labels.exitStay}</AlertDialogCancel>
                  <AlertDialogAction variant="game-soft" size="game" className="w-full" onClick={leave}>{labels.exitLeave}</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          ) : (
            leaveButton
          )}

          {/* Progress bar with the star running along it */}
          <div
            role="progressbar"
            aria-valuenow={Math.round(result ? 100 : done)}
            aria-valuemin={0}
            aria-valuemax={100}
            className="relative mr-2 h-4 flex-1 rounded-full border-2 border-book-line bg-white"
          >
            <div className="h-full rounded-full bg-book-orange transition-[width] duration-500" style={{ width: `${result ? 100 : done}%` }} />
            <span className="absolute top-1/2 -translate-1/2 transition-[left] duration-500" style={{ left: `${result ? 100 : done}%` }}>
              <Emoji name="glowingStar" className="size-8" />
            </span>
          </div>

          {playing && step.total > 0 && (
            <span className="shrink-0 text-sm font-extrabold text-ink-3 tabular-nums sm:text-base">
              {step.done}/{step.total}
            </span>
          )}
          {fs.supported && (
            <Button
              variant="game-soft"
              size="game-icon"
              onClick={fs.toggle}
              aria-label={fs.on ? labels.exitFullscreen : labels.fullscreen}
              title={fs.on ? labels.exitFullscreen : labels.fullscreen}
              className="shrink-0"
            >
              {fs.on ? <ArrowsInSimpleIcon weight="bold" /> : <ArrowsOutSimpleIcon weight="bold" />}
            </Button>
          )}
        </div>
      </header>

      <main id="main" ref={scroller} className="flex-1 overflow-x-hidden overflow-y-auto overscroll-contain">
        <div className="mx-auto flex min-h-full max-w-6xl flex-col px-3 py-4 sm:px-6 sm:py-5">
          {learning ? (
            <Learn cards={lessonFor(grade, slug, locale, game)} play={play} onPlay={start} />
          ) : !deck ? (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <motion.div
                initial={{ scale: 0.6, rotate: -8 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 220, damping: 14 }}
                className="grid size-36 place-items-center rounded-[2.5rem] border-2 border-book-line bg-white shadow-[0_6px_0_var(--color-book-line)]"
              >
                <Emoji name={emoji[game]} className="size-24" />
              </motion.div>
              <p className="mt-8 font-extrabold tracking-wide text-book-orange uppercase">{book(topic)}</p>
              <h1 className="mt-1 text-3xl font-black text-balance sm:text-[2.6rem]">{name.title}</h1>
              <Button variant="game" size="game" onClick={() => {
                  // Games fill the whole screen (not available on iPhone, where the page is already full-window).
                  if (fs.supported) fs.enter();
                  // Topics without "learn first" cards start right away.
                  if (lessonFor(grade, slug, locale, game).length) setLearning(true);
                  else start();
                }} className="mt-8 w-full max-w-xs">
                <PlayIcon weight="fill" />
                {labels.start}
              </Button>
            </div>
          ) : result ? (
            <Finish result={result} play={play} back={play.back} onBack={leave} onAgain={start} />
          ) : (
            <div key={round} className="flex flex-1 flex-col justify-center">
              {deck.game === "star" && <StarQuiz {...props} questions={deck.questions} />}
              {deck.game === "show" && <QuizShow {...props} questions={deck.questions} />}
              {deck.game === "delivery" && <DeliveryGame {...props} rounds={deck.rounds} />}
              {deck.game === "memory" && <MemoryGame {...props} pairs={deck.pairs} />}
              {deck.game === "write" && <WriteGame {...props} cards={deck.cards} />}
              {deck.game === "blocks" && <BlocksGame {...props} columns={deck.columns} tasks={deck.tasks} />}
              {deck.game === "balloons" && <BalloonGame {...props} waves={deck.waves} />}
              {deck.game === "detective" && <DetectiveGame {...props} claims={deck.claims} />}
              {(deck.game === "find" || deck.game === "odd" || deck.game === "next") && <PickGame {...props} rounds={deck.rounds} />}
              {deck.game === "sort" && <SortGame {...props} rounds={deck.rounds} />}
              {deck.game === "count" && <CountGame {...props} rounds={deck.rounds} />}
              {deck.game === "pairs" && <PairsGame {...props} pairs={deck.pairs} />}
              {deck.game === "path" && <PathGame {...props} rounds={deck.rounds} words={deck.words} />}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

/** Before playing: the rules of the topic, each with a worked example. */
function Learn({ cards, play, onPlay }: { cards: Lesson[]; play: PlayLabels; onPlay: () => void }) {
  return (
    <div className="mx-auto my-auto w-full max-w-2xl">
      <h1 className="flex items-center justify-center gap-3 text-3xl font-black text-book-orange">
        <Emoji name="lightBulb" className="size-9" />
        {play.learn}
      </h1>
      <ol className="mt-6 space-y-4">
        {cards.map((card, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.12 }}
            className="rounded-3xl border-2 border-book-line bg-white p-4 text-center shadow-[0_4px_0_var(--color-book-line)]"
          >
            <p className="text-2xl font-black tabular-nums sm:text-3xl">
              <Rich text={card.example} />
            </p>
            <p className="mt-2 text-base font-bold text-ink-2 sm:text-lg">
              <Rich text={card.text} />
            </p>
          </motion.li>
        ))}
      </ol>
      <Button variant="game" size="game" onClick={onPlay} className="mt-6 w-full">
        <PlayIcon weight="fill" />
        {play.understood}
      </Button>
    </div>
  );
}

function Finish({ result, play, back, onBack, onAgain }: { result: Result; play: PlayLabels; back: string; onBack: () => void; onAgain: () => void }) {
  const share = result.right / result.total;
  const stars = share >= 0.9 ? 3 : share >= 0.6 ? 2 : share >= 0.3 ? 1 : 0;
  return (
    <div className="flex flex-1 flex-col items-center justify-center text-center">
      <div className="flex items-end gap-2" aria-label={`${stars}/3`} role="img">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            initial={{ scale: 0, rotate: -40 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 12, delay: 0.15 + i * 0.18 }}
            className={cn(i === 1 && "mb-6", i >= stars && "opacity-25 grayscale")}
          >
            <Emoji name="glowingStar" className={i === 1 ? "size-28" : "size-20"} />
          </motion.span>
        ))}
      </div>
      <h1 className="mt-6 text-3xl font-black text-balance text-book-orange sm:text-4xl">
        {stars === 3 ? play.excellent : stars === 2 ? play.nice : play.keep}
      </h1>
      <p className="mt-3 text-xl font-extrabold">{play.result.replace("{a}", String(result.right)).replace("{b}", String(result.total))}</p>
      {result.points !== undefined && <p className="mt-1 text-lg font-bold text-ink-2">{play.score}: {result.points}</p>}
      <div className="mt-10 flex w-full max-w-md flex-col gap-3 sm:flex-row">
        <Button variant="game" size="game" onClick={onAgain} className="w-full sm:flex-1">{play.again}</Button>
        <Button variant="game-soft" size="game" onClick={onBack} className="w-full sm:flex-1">{back}</Button>
      </div>
    </div>
  );
}
