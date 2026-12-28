"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useState } from "react";
import {
  ArrowLeftIcon,
  CaretDownIcon,
  CheckCircleIcon,
  MagnifyingGlassIcon,
  PauseCircleIcon,
  PlayIcon,
  TranslateIcon,
  XIcon,
} from "@phosphor-icons/react";
import { loadSet, loadWordList, SAT_INDEX } from "@/content/sat/vocab/load";
import { finishDay, planKeys, REVIEW_LIMIT, todayOf } from "@/content/sat/vocab/plan";
import { isStarted, PER_DAY, setPerDay, setPlan, type SatPlan, type SatState } from "@/content/sat/vocab/progress";
import { nextReviews, type DayKey } from "@/content/sat/vocab/review";
import { searchWords } from "@/content/sat/vocab/search";
import { SAT_SOURCE, wordKey, type SatEntry, type SatListWord } from "@/content/sat/vocab/words";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { useStore } from "@/lib/local-store";
import { pillButton } from "../modal";
import { startNext } from "./actions";
import { Bar, Choice } from "./controls";
import { useKeys, useToday } from "./hooks";
import { ContinueSet, SetList } from "./set-list";
import { useSpeaker, type Speaker } from "./speaker";
import { vocabulary } from "./store";
import { fill, longDay, statusOf, whenDue, type VocabLabels } from "./text";
import { WordCard } from "./word-card";

/** SAT English Vocabularies: what to do today, the set to go on with, the plan, search, and all sets. */
export function VocabHub({ labels: L, locale, satHref, base }: { labels: VocabLabels; locale: Locale; satHref: string; base: string }) {
  const sat = useStore(vocabulary);
  // "" until the page runs in the browser: the saved words and the day of the learner are only known there.
  const today = useToday();
  const speaker = useSpeaker();

  return (
    <div className="space-y-10">
      <header className="flex items-start gap-4">
        <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-2xl bg-(--color-mod-teal) text-white">
          <TranslateIcon size={26} weight="duotone" />
        </span>
        <div className="min-w-0">
          <Link href={satHref} className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink-3 hover:text-ink">
            <ArrowLeftIcon size={13} weight="bold" /> {L.back}
          </Link>
          <h1 lang="en" className="text-[clamp(1.6rem,1.3rem+1.2vw,2.2rem)] leading-tight font-semibold tracking-[-0.03em] text-ink">{L.title}</h1>
        </div>
      </header>

      {today === "" ? (
        <div aria-busy="true" className="min-h-[36rem]" />
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <Today L={L} sat={sat} today={today} runHref={`${base}/practice`} />
            <ContinueSet L={L} base={base} className={card} />
          </div>
          <SetList L={L} base={base} />
          <Search L={L} sat={sat} today={today} speaker={speaker} />
          <Plan L={L} sat={sat} today={today} locale={locale} />
          <p lang="en" className="text-sm text-ink-3">{SAT_SOURCE}</p>
        </>
      )}
    </div>
  );
}

const card = "min-w-0 rounded-[1.5rem] bg-surface p-5 shadow-card ring-1 ring-line sm:p-7";

/* ── Today ───────────────────────────────────────────────────────────────── */

function Today({ L, sat, today, runHref }: { L: VocabLabels; sat: SatState; today: DayKey; runHref: string }) {
  const router = useRouter();
  const T = L.today;
  const plan = todayOf(sat, SAT_INDEX, today);
  const parts = [
    plan.reviews > 0 && fill(T.reviews, { n: plan.reviews }),
    plan.resume && T.group,
    plan.newWords > 0 && fill(T.words, { n: plan.newWords }),
  ].filter((part) => part !== false);
  const todo = parts.length > 0;
  const title = todo ? parts.join(T.and) : T.nothing;
  const soon = nextReviews(Object.values(sat.words).map((word) => word.card), today);
  const keys = planKeys(SAT_INDEX, sat.plan);
  const started = keys.filter((key) => isStarted(sat, key)).length;

  function go() {
    // With no review and no open group, the first group of new words opens here.
    if (plan.reviews === 0 && !plan.resume) startNext();
    router.push(runHref);
  }
  useKeys({ Enter: todo ? go : undefined });

  return (
    <section aria-labelledby="vocab-today" className={cn(card, "flex flex-col bg-[linear-gradient(135deg,var(--color-brand-soft),var(--color-surface)_75%)]")}>
      <h2 id="vocab-today" className="flex items-start gap-2.5 text-[clamp(1.35rem,1.1rem+1vw,1.8rem)] leading-tight font-semibold tracking-[-0.02em] text-balance text-ink">
        {!todo && <CheckCircleIcon size={28} weight="fill" aria-hidden="true" className="shrink-0 text-good" />}
        <span className="first-letter:uppercase">{title}</span>
      </h2>
      {!todo && soon && (
        <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{fill(T.next, { n: soon.count, when: whenDue(L, soon.day, today) })}</p>
      )}
      {todo && (
        <button type="button" onClick={go} className={cn(pillButton.primary, "mt-5 h-12 self-start px-7")}>
          <PlayIcon size={16} weight="fill" /> {T.start}
        </button>
      )}
      {plan.paused && (
        <div className="mt-5 flex gap-2.5 rounded-2xl bg-gold-soft px-4 py-3 text-sm leading-relaxed text-gold-ink">
          <PauseCircleIcon size={20} weight="duotone" className="mt-0.5 shrink-0" />
          <p>{fill(T.paused, { limit: REVIEW_LIMIT })}</p>
        </div>
      )}
      <div className="mt-auto pt-6">
        <Bar part={started / keys.length} />
        <p className="mt-2 text-sm font-medium text-ink-2 tabular-nums">{fill(T.started, { n: started, total: keys.length })}</p>
      </div>
    </section>
  );
}

/* ── Plan ────────────────────────────────────────────────────────────────── */

function Plan({ L, sat, today, locale }: { L: VocabLabels; sat: SatState; today: DayKey; locale: Locale }) {
  const P = L.plan;
  // A day is promised only when every word of the plan can be taught.
  const finish = todayOf(sat, SAT_INDEX, today).notReady === 0 ? finishDay(sat, SAT_INDEX, today) : null;
  const plans: { value: SatPlan; label: string }[] = [
    { value: "top300", label: P.top300 },
    { value: "all", label: P.all },
  ];
  return (
    <section aria-labelledby="vocab-plan" className={card}>
      <h2 id="vocab-plan" className="sr-only">{P.title}</h2>
      <div className="grid max-w-3xl gap-4 sm:grid-cols-2 sm:gap-6">
        <Choice label={P.words} value={sat.plan} options={plans} onChange={(plan) => vocabulary.set((state) => setPlan(state, plan))} />
        <Choice
          label={P.perDay}
          value={sat.perDay}
          options={PER_DAY.map((value) => ({ value, label: String(value) }))}
          onChange={(perDay) => vocabulary.set((state) => setPerDay(state, perDay))}
        />
      </div>
      {finish && <p className="mt-4 text-sm text-ink-2">{fill(P.finish, { day: longDay(locale, finish.day, today) })}</p>}
    </section>
  );
}

/* ── Search ──────────────────────────────────────────────────────────────── */

interface WordsProps {
  L: VocabLabels;
  sat: SatState;
  today: DayKey;
  speaker: Speaker;
}

function Search({ L, sat, today, speaker }: WordsProps) {
  const S = L.search;
  const [query, setQuery] = useState("");
  const [list, setList] = useState<SatListWord[] | null>(null);
  const [problem, setProblem] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const wanted = useDeferredValue(query.trim());
  // The list of all words is loaded when the learner begins to search.
  const searching = query.trim() !== "";
  useEffect(() => {
    if (!searching || list) return;
    loadWordList().then(
      (words) => {
        setList(words);
        setProblem(false);
      },
      () => setProblem(true),
    );
  }, [searching, list]);
  const found = list ? searchWords(list, wanted) : [];
  const change = (text: string) => {
    setQuery(text);
    setOpen(null);
  };

  return (
    <section aria-labelledby="vocab-search">
      <h2 id="vocab-search" className="sr-only">{S.title}</h2>
      <label className="relative block max-w-xl">
        <MagnifyingGlassIcon size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-3" />
        <input
          value={query}
          onChange={(event) => change(event.target.value)}
          placeholder={S.placeholder}
          aria-label={S.placeholder}
          autoComplete="off"
          className="h-12 w-full rounded-full bg-surface pr-11 pl-11 text-[15px] text-ink ring-1 ring-line-strong outline-none placeholder:text-ink-4 focus:ring-2 focus:ring-brand"
        />
        {query && (
          <button type="button" onClick={() => change("")} aria-label={S.clear} className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-ink-3 hover:bg-sunken">
            <XIcon size={14} weight="bold" />
          </button>
        )}
      </label>
      {searching && problem && <p role="alert" className="mt-3 text-sm text-bad-ink">{L.failed}</p>}
      {list && wanted.length >= 2 && found.length === 0 && <p className="mt-3 text-sm text-ink-3">{S.empty}</p>}
      {found.length > 0 && (
        <ul className="mt-4 max-w-2xl divide-y divide-line overflow-hidden rounded-[1.5rem] bg-surface shadow-card ring-1 ring-line">
          {found.map((word) => {
            const isOpen = open === word.key;
            return (
              <li key={word.key}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : word.key)}
                  className="flex min-h-14 w-full items-center gap-4 px-5 py-2.5 text-left hover:bg-sunken/60"
                >
                  <span lang="en" className="shrink-0 text-[17px] font-semibold text-ink">{word.word}</span>
                  <span lang={word.uzbek ? "uz-Latn" : "en"} className="min-w-0 flex-1 truncate text-right text-sm text-ink-3">{word.uzbek ?? word.meaning}</span>
                  <CaretDownIcon size={14} weight="bold" className={cn("shrink-0 text-ink-3 transition-transform", isOpen && "rotate-180")} />
                </button>
                {isOpen && (
                  <div className="px-3 pb-4 sm:px-5">
                    <FoundWord L={L} sat={sat} today={today} speaker={speaker} set={word.set} wanted={word.key} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** The card of one word. Its set is loaded now. */
function FoundWord({ L, sat, today, speaker, set, wanted }: WordsProps & { set: string; wanted: string }) {
  const [entry, setEntry] = useState<SatEntry | null | undefined>(undefined);
  useEffect(() => {
    let current = true;
    loadSet(set).then(
      (file) => current && setEntry(file.words.find((one) => wordKey(one.word) === wanted) ?? null),
      () => current && setEntry(null),
    );
    return () => {
      current = false;
    };
  }, [set, wanted]);
  const review = sat.words[wanted];
  if (entry === undefined) return <p aria-busy="true" className="py-3 text-sm text-ink-3">{L.loading}</p>;
  if (entry === null) return <p role="alert" className="py-3 text-sm text-bad-ink">{L.failed}</p>;
  return (
    <>
      <WordCard entry={entry} L={L} speaker={speaker} />
      {review && <p className="mt-1.5 px-2 text-[13px] text-ink-3">{statusOf(L, review, today)}</p>}
    </>
  );
}
