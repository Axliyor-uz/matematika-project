"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, BookOpenTextIcon, CaretDownIcon, CaretRightIcon, CardsIcon, CheckCircleIcon, ExamIcon } from "@phosphor-icons/react";
import { finishStep, isDone, nextStep, progressOf, SET_STEPS, type SetStep } from "@/content/sat/vocab/steps";
import { label, wordKey, type SatEntry } from "@/content/sat/vocab/words";
import { cn } from "@/lib/cn";
import { useStore } from "@/lib/local-store";
import { pillButton } from "../modal";
import { Switch } from "./controls";
import { useToday } from "./hooks";
import { useSpeaker, type Speaker } from "./speaker";
import { stepHref } from "./step-parts";
import { vocabSets, vocabulary } from "./store";
import { fill, statusOf, type VocabLabels } from "./text";
import { Listen, WordCard } from "./word-card";

export interface SetLink {
  name: string;
  href: string;
}

const ICONS = { words: CardsIcon, passage: BookOpenTextIcon, quiz: ExamIcon };

/** One set: its three steps (words, passage, quiz), and its 25 words. */
export function VocabSet({
  L,
  base,
  id,
  name,
  title,
  about,
  words,
  minutes,
  questions,
  previous,
  next,
}: {
  L: VocabLabels;
  /** The words page. */
  base: string;
  id: string;
  name: string;
  title: string;
  about: string;
  words: readonly SatEntry[];
  /** How long the passage takes. */
  minutes: number;
  /** How many questions the quiz has. */
  questions: number;
  previous: SetLink | null;
  next: SetLink | null;
}) {
  const S = L.set;
  const router = useRouter();
  const progress = progressOf(useStore(vocabSets), id);
  const recommended = nextStep(progress);
  const quizDetail = progress.picks.length > 0 ? S.resume : progress.best ? fill(L.quiz.score, { ...progress.best }) : fill(S.detail.quiz, { n: questions });
  const details: Record<SetStep, string> = {
    words: fill(S.detail.words, { n: words.length }),
    passage: fill(S.detail.passage, { n: minutes }),
    quiz: quizDetail,
  };

  return (
    <div className="space-y-8">
      <header>
        <Link href={base} className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink-3 hover:text-ink">
          <ArrowLeftIcon size={13} weight="bold" /> {S.back}
        </Link>
        <p className="mt-2 text-sm font-medium text-ink-3">{name}</p>
        <h1 lang="en" className="mt-0.5 text-[clamp(1.6rem,1.3rem+1.2vw,2.2rem)] leading-tight font-semibold tracking-[-0.03em] text-balance text-ink">{title}</h1>
        <p lang="uz-Latn" className="mt-2 max-w-2xl text-[15px] leading-relaxed text-pretty text-ink-2">{about}</p>
      </header>

      <ol className="grid gap-3 md:grid-cols-3 md:gap-4">
        {SET_STEPS.map((step, i) => {
          const Icon = ICONS[step];
          const done = isDone(progress, step);
          const next = step === recommended;
          const className = cn(
            "flex h-full items-center gap-3.5 rounded-[1.5rem] p-4 shadow-card ring-1 transition-colors sm:p-5",
            next ? "bg-brand-soft ring-2 ring-brand" : "bg-surface ring-line hover:bg-sunken/60",
          );
          const content = (
            <>
              <span aria-hidden="true" className={cn("grid size-11 shrink-0 place-items-center rounded-2xl", next ? "bg-brand text-on-brand" : done ? "bg-good-soft text-good-ink" : "bg-sunken text-ink-2")}>
                <Icon size={24} weight="duotone" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 text-[17px] font-semibold text-ink">
                  {i + 1}. {L.steps[step]}
                  {done && <CheckCircleIcon size={18} weight="fill" aria-label={S.done} className="shrink-0 text-good" />}
                </span>
                <span className="block text-sm text-ink-3 tabular-nums">{details[step]}</span>
              </span>
              <CaretRightIcon size={16} weight="bold" aria-hidden="true" className={cn("shrink-0 text-ink-3", step === "words" && "rotate-90")} />
            </>
          );
          return (
            <li key={step}>
              {step === "words" ? (
                <a href="#words" className={className}>{content}</a>
              ) : (
                <Link href={stepHref(base, id, step)} className={className}>{content}</Link>
              )}
            </li>
          );
        })}
      </ol>

      <WordList L={L} words={words} />

      <button
        type="button"
        onClick={() => {
          vocabSets.set((state) => finishStep(state, id, "words"));
          router.push(stepHref(base, id, "passage"));
        }}
        className={cn(pillButton.primary, "mx-auto flex h-12 w-full max-w-sm px-6")}
      >
        {S.toPassage} <ArrowRightIcon size={16} weight="bold" />
      </button>

      <nav aria-label={L.sets.title} className="flex flex-wrap justify-between gap-3 text-sm font-semibold text-ink-2">
        {previous ? (
          <Link href={previous.href} className="inline-flex min-h-11 items-center gap-1.5 hover:text-ink">
            <ArrowLeftIcon size={14} weight="bold" /> {previous.name}
          </Link>
        ) : <span />}
        {next && (
          <Link href={next.href} className="inline-flex min-h-11 items-center gap-1.5 hover:text-ink">
            {next.name} <ArrowRightIcon size={14} weight="bold" />
          </Link>
        )}
      </nav>
    </div>
  );
}

/** The 25 words in a list that is quick to read. A word opens to its card. With the meanings hidden it is a small test. */
function WordList({ L, words }: { L: VocabLabels; words: readonly SatEntry[] }) {
  const S = L.set;
  const speaker = useSpeaker();
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section id="words" aria-labelledby="set-words" className="scroll-mt-24">
      <h2 id="set-words" className="sr-only">{S.list}</h2>
      <Switch label={S.hide} on={hidden} onChange={setHidden} />
      <ul className="mt-2 divide-y divide-line overflow-hidden rounded-[1.5rem] bg-surface shadow-card ring-1 ring-line">
        {words.map((entry) => (
          <WordRow
            key={entry.id}
            L={L}
            entry={entry}
            hidden={hidden}
            speaker={speaker}
            open={open === entry.id}
            onToggle={() => setOpen(open === entry.id ? null : entry.id)}
          />
        ))}
      </ul>
    </section>
  );
}

function WordRow({
  L,
  entry,
  hidden,
  speaker,
  open,
  onToggle,
}: {
  L: VocabLabels;
  entry: SatEntry;
  hidden: boolean;
  speaker: Speaker;
  open: boolean;
  onToggle: () => void;
}) {
  const today = useToday();
  const review = useStore(vocabulary).words[wordKey(entry.word)];
  const word = label(entry.word);
  return (
    <li>
      <div className="flex items-center gap-1 pr-2 sm:pr-3">
        <button type="button" aria-expanded={open} onClick={onToggle} className="flex min-h-16 min-w-0 flex-1 items-center gap-3 py-3 pl-5 text-left">
          <CaretDownIcon size={14} weight="bold" className={cn("shrink-0 text-ink-3 transition-transform", open && "rotate-180")} />
          <span className="min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-5">
            <span lang="en" className="block shrink-0 text-[17px] font-semibold break-words text-ink sm:w-52">{word}</span>
            {!hidden && !open && (
              <span className="mt-0.5 block min-w-0 text-[15px] leading-snug text-pretty text-ink-2">
                {entry.uzbek && <span lang="uz-Latn" className="mr-2 font-medium text-ink">{entry.uzbek}</span>}
                <span lang="en">{entry.meaning}</span>
              </span>
            )}
          </span>
        </button>
        <Listen text={word.replace(/[()]/g, "")} name={L.card.listenWord} speaker={speaker} />
      </div>
      {open && (
        <div className="px-3 pb-4 sm:px-5">
          <WordCard entry={entry} L={L} speaker={speaker} />
          {review && today !== "" && <p className="mt-1.5 px-2 text-[13px] text-ink-3">{statusOf(L, review, today)}</p>}
        </div>
      )}
    </li>
  );
}
