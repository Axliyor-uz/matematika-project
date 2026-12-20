"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import {
  ArrowCounterClockwiseIcon,
  ArrowLeftIcon,
  BookmarkSimpleIcon,
  CaretDownIcon,
  CheckIcon,
  LightbulbIcon,
  MinusIcon,
  SealCheckIcon,
  XIcon,
} from "@phosphor-icons/react";
import { pillButton } from "@/components/sat/modal";
import {
  bank,
  breakdown,
  gradeFor,
  isCorrect,
  milliyPaper,
  nextGrade,
  paperSlots,
  SECTIONS,
  sectionName,
  TOPICS,
  topicName,
  type Tally,
} from "@/content/milliy/engine";
import type { MilliyAttempt, MilliySlot, MilliyTopic } from "@/content/milliy/types";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { LangSwitch } from "./lang-switch";
import { clock, fill, num, sectionTone, stamp, TONE, type AllLabels, type MilliyLabels } from "./meta";
import { QuestionView, Solution } from "./question";
import { attempts, chosenLang, useMilliyLang, useStore } from "./store";

const noop = () => () => {};

type Row = { slot: MilliySlot; given: string; ok: boolean; blank: boolean; flagged: boolean };
type Filter = "all" | "wrong" | "blank" | "flagged";

export function MilliyResults({
  attemptId,
  labels,
  locale,
  hubHref,
  runBase,
}: {
  attemptId: string;
  labels: AllLabels;
  locale: Locale;
  hubHref: string;
  runBase: string;
}) {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const lang = useMilliyLang(locale);
  const L = labels[lang];
  const attempt = useStore(attempts).find((a) => a.id === attemptId);
  const paper = attempt ? milliyPaper(attempt.paperId) : undefined;

  if (!mounted) return <div className="min-h-dvh bg-paper" />;
  if (!attempt || !paper) {
    return (
      <div className="grid min-h-dvh place-items-center bg-paper p-6 text-center">
        <div>
          <h1 className="text-xl font-semibold text-ink">{L.report.notFound}</h1>
          <p className="mt-2 text-ink-2">{L.report.notFoundText}</p>
          <Link href={hubHref} className={cn(pillButton.dark, "mt-6")}>{L.run.toHub}</Link>
        </div>
      </div>
    );
  }
  return <Report attempt={attempt} slots={paperSlots(paper)} L={L} lang={lang} hubHref={hubHref} runBase={runBase} />;
}

function Report({
  attempt,
  slots,
  L,
  lang,
  hubHref,
  runBase,
}: {
  attempt: MilliyAttempt;
  slots: MilliySlot[];
  L: MilliyLabels;
  lang: Locale;
  hubHref: string;
  runBase: string;
}) {
  const R = L.report;
  const b = useMemo(() => breakdown(slots, attempt.answers), [slots, attempt.answers]);
  const rows = useMemo<Row[]>(
    () =>
      slots.map((slot) => {
        const given = attempt.answers[slot.key] ?? "";
        return { slot, given, ok: isCorrect(slot, given), blank: !given.trim(), flagged: attempt.flagged.includes(slot.key) };
      }),
    [slots, attempt],
  );

  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<string | null>(null);
  const shown = rows.filter((r) =>
    filter === "all" ? true : filter === "wrong" ? !r.ok && !r.blank : filter === "blank" ? r.blank : r.flagged,
  );
  const counts: Record<Filter, number> = {
    all: rows.length,
    wrong: rows.filter((r) => !r.ok && !r.blank).length,
    blank: rows.filter((r) => r.blank).length,
    flagged: rows.filter((r) => r.flagged).length,
  };

  const seconds = (attempt.finishedAt - attempt.startedAt) / 1000;
  const date = stamp(attempt.finishedAt);

  const openRow = (key: string) => {
    setFilter("all");
    setOpen(key);
    requestAnimationFrame(() => document.getElementById(`row-${key}`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
  };

  return (
    <div lang={lang} className="min-h-dvh bg-paper pb-16" style={{ "--tone": TONE } as CSSProperties}>
      <header className="sticky top-0 z-20 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href={hubHref} className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-ink-2 hover:bg-sunken">
            <ArrowLeftIcon size={15} weight="bold" /> <span className="hidden sm:inline">{L.title}</span>
          </Link>
          <p className="min-w-0 truncate text-sm font-semibold text-ink">{attempt.paperTitle[lang]}</p>
          <div className="flex shrink-0 items-center gap-2">
            <LangSwitch value={lang} onChange={(l) => chosenLang.set(l)} label={L.language} className="hidden sm:inline-flex" />
            <Link href={`${runBase}/${attempt.paperId}`} className={cn(pillButton.soft, "h-9 px-4 text-sm")}>
              <ArrowCounterClockwiseIcon size={15} weight="bold" /> <span className="hidden sm:inline">{R.retake}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 pt-6 sm:px-6 sm:pt-10">
        <ScoreHero attempt={attempt} L={L} lang={lang} date={date} />

        {/* KPI row */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label={R.correct} value={`${b.overall.correct}/${b.overall.total}`} />
          <Stat label={L.stats.balls} value={`${num(b.overall.earned, lang)}/${num(b.overall.max, lang)}`} />
          <Stat label={R.time} value={clock(seconds)} />
          <Stat label={R.perQuestion} value={clock(seconds / Math.max(1, rows.length))} />
        </section>

        <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
          <Panel title={R.sections}>
            <ul className="space-y-4">
              {SECTIONS.map((sec) => {
                const t = b.sections[sec];
                if (!t.total) return null;
                return (
                  <li key={sec}>
                    <Meter
                      label={
                        <span className="inline-flex items-center gap-2">
                          <span className="size-2.5 rounded-full" style={{ background: sectionTone[sec] }} />
                          {sec} · {sectionName(sec, lang)}
                        </span>
                      }
                      tally={t}
                      lang={lang}
                      color={sectionTone[sec]}
                    />
                  </li>
                );
              })}
            </ul>
          </Panel>
          <Topics topics={b.topics} L={L} lang={lang} />
        </section>

        <AnswerSheet rows={rows} L={L} lang={lang} onPick={openRow} />

        {/* Review */}
        <section className="rounded-[1.5rem] bg-surface p-4 shadow-card ring-1 ring-line sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-tight text-ink">{R.review}</h2>
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={R.review}>
              {(["all", "wrong", "blank", "flagged"] as Filter[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={filter === f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "h-8 rounded-full px-3 text-[13px] font-semibold transition-colors",
                    filter === f ? "bg-ink text-paper" : "bg-sunken text-ink-2 hover:bg-line",
                  )}
                >
                  {R.filters[f]}
                  <span className="ml-1.5 tabular-nums opacity-70">{counts[f]}</span>
                </button>
              ))}
            </div>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {shown.map((r) => (
              <ReviewRow
                key={r.slot.key}
                row={r}
                L={L}
                lang={lang}
                answers={attempt.answers}
                open={open === r.slot.key}
                onToggle={() => setOpen((k) => (k === r.slot.key ? null : r.slot.key))}
              />
            ))}
            {shown.length === 0 && <li className="py-10 text-center text-sm text-ink-3">{R.nothing}</li>}
          </ul>
        </section>
      </main>
    </div>
  );
}

/* ── Score and grade ─────────────────────────────────────────────────────── */

function ScoreHero({ attempt, L, lang, date }: { attempt: MilliyAttempt; L: MilliyLabels; lang: Locale; date: string }) {
  const R = L.report;
  const grade = attempt.full ? gradeFor(attempt.score) : null;
  const next = attempt.full ? nextGrade(attempt.score) : null;
  const lowest = bank.grades[bank.grades.length - 1].min;

  return (
    <section className="relative isolate animate-rise overflow-hidden rounded-[1.75rem] bg-[linear-gradient(135deg,color-mix(in_oklab,var(--tone)_13%,var(--color-surface)),var(--color-surface)_70%)] p-6 ring-1 ring-line motion-reduce:animate-none sm:p-9">
      <span aria-hidden="true" className="bg-plot absolute inset-0 -z-10 opacity-50 [mask-image:linear-gradient(100deg,transparent_40%,black)]" />
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:items-center">
        <div className="flex items-center gap-5">
          {attempt.full && (
            <div
              className={cn(
                "grid size-24 shrink-0 place-items-center rounded-full text-center ring-4 sm:size-28",
                grade ? "bg-[color-mix(in_oklab,var(--tone)_22%,var(--color-surface))] ring-[color-mix(in_oklab,var(--tone)_55%,transparent)]" : "bg-sunken ring-line",
              )}
            >
              <span>
                <SealCheckIcon size={18} weight="fill" className={cn("mx-auto", grade ? "text-(--tone)" : "text-ink-4")} aria-hidden="true" />
                <span className="block text-[2rem] leading-none font-bold text-ink sm:text-[2.4rem]">{grade?.grade ?? "—"}</span>
                <span className="mt-0.5 block text-[11px] font-medium text-ink-3">{R.grade}</span>
              </span>
            </div>
          )}
          <div>
            <p className="text-sm font-semibold text-ink-3">
              {R.score} · {date}
            </p>
            <p className="mt-1 flex items-baseline gap-2">
              <span className="text-[clamp(3rem,2rem+4vw,4.5rem)] leading-none font-semibold tracking-[-0.04em] text-ink tabular-nums">
                {num(attempt.score, lang)}
              </span>
              <span className="text-base font-medium text-ink-3">{R.outOf}</span>
            </p>
            {attempt.full && (
              <p className="mt-2 text-sm font-medium text-ink-2">
                {!grade && <span className="mr-1 text-bad-ink">{R.noCert}.</span>}
                {next ? fill(R.next, { g: next.grade.grade, n: num(next.missing, lang) }) : R.top}
              </p>
            )}
          </div>
        </div>

        {/* A meter on the 0–100 scale, with the grade thresholds as ticks. */}
        <div aria-hidden="true">
          <div className="relative h-4 rounded-full bg-sunken ring-1 ring-line">
            <span
              className="absolute inset-y-0 left-0 animate-reveal rounded-full bg-(--tone) motion-reduce:animate-none"
              style={{ width: `${Math.max(1.5, attempt.score)}%` }}
            />
            {attempt.full &&
              bank.grades.map((g) => (
                <span key={g.grade} className="absolute -inset-y-1 w-0.5 rounded-full bg-surface" style={{ left: `${g.min}%` }} />
              ))}
          </div>
          {attempt.full ? (
            <div className="relative mt-2 h-8 text-[11px] font-semibold text-ink-3 tabular-nums">
              <span className="absolute left-0">0</span>
              <span className="absolute top-3.5 -translate-x-full" style={{ left: `${lowest}%` }}>
                {lowest}
              </span>
              {bank.grades.map((g, i) => (
                <span
                  key={g.grade}
                  className={cn("absolute -translate-x-1/2", i % 2 ? "top-0" : "top-3.5", grade?.grade === g.grade && "text-ink")}
                  style={{ left: `${(g.min + (i === 0 ? 100 : bank.grades[i - 1].min)) / 2}%` }}
                >
                  {g.grade}
                </span>
              ))}
              <span className="absolute right-0">100</span>
            </div>
          ) : (
            <div className="mt-2 flex justify-between text-[11px] font-medium text-ink-3 tabular-nums">
              {[0, 25, 50, 75, 100].map((v) => <span key={v}>{v}</span>)}
            </div>
          )}
        </div>
      </div>
      <p className="mt-6 max-w-2xl text-[13px] leading-relaxed text-ink-3">{attempt.full ? R.estimate : R.miniNote}</p>
    </section>
  );
}

/* ── Topics ──────────────────────────────────────────────────────────────── */

function Topics({ topics, L, lang }: { topics: Record<MilliyTopic, Tally>; L: MilliyLabels; lang: Locale }) {
  const R = L.report;
  const present = TOPICS.filter((t) => topics[t].total > 0);
  const share = (t: MilliyTopic) => topics[t].earned / topics[t].max;
  // Ranked on lost balls, so a big topic with gaps outranks a one-question slip.
  const lost = (t: MilliyTopic) => topics[t].max - topics[t].earned;
  const weakest = [...present].sort((a, b) => lost(b) - lost(a))[0];
  const strongest = [...present].sort((a, b) => share(b) - share(a) || topics[b].max - topics[a].max)[0];
  const perfect = present.every((t) => lost(t) < 0.05);

  return (
    <Panel title={R.topics}>
      <ul className="space-y-3.5">
        {present.map((t) => (
          <li key={t}>
            <Meter
              label={
                <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  {topicName(t, lang)}
                  {!perfect && t === weakest && <Badge tone="bad">{R.weakest}</Badge>}
                  {!perfect && t === strongest && share(t) > 0 && t !== weakest && <Badge tone="good">{R.strongest}</Badge>}
                </span>
              }
              tally={topics[t]}
              lang={lang}
              color="var(--tone)"
            />
          </li>
        ))}
      </ul>
      <p className="mt-5 flex gap-2.5 rounded-xl bg-gold-soft p-3 text-[13px] leading-relaxed text-gold-ink">
        <LightbulbIcon size={18} weight="duotone" className="mt-0.5 shrink-0" />
        {perfect ? R.perfect : fill(R.advice, { t: topicName(weakest, lang), n: num(lost(weakest), lang) })}
      </p>
    </Panel>
  );
}

function Badge({ tone, children }: { tone: "good" | "bad"; children: ReactNode }) {
  return (
    <span className={cn("inline-flex h-5 items-center rounded-full px-2 text-[11px] font-semibold", tone === "good" ? "bg-good-soft text-good-ink" : "bg-bad-soft text-bad-ink")}>
      {children}
    </span>
  );
}

/* ── Answer sheet ────────────────────────────────────────────────────────── */

function AnswerSheet({ rows, L, lang, onPick }: { rows: Row[]; L: MilliyLabels; lang: Locale; onPick: (key: string) => void }) {
  const R = L.report;
  return (
    <section className="rounded-[1.5rem] bg-surface p-5 shadow-card ring-1 ring-line sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-ink">{R.sheet}</h2>
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-3">
          <li className="flex items-center gap-1.5"><Mark state="ok" small />{R.right}</li>
          <li className="flex items-center gap-1.5"><Mark state="bad" small />{R.wrong}</li>
          <li className="flex items-center gap-1.5"><Mark state="blank" small />{R.blank}</li>
          <li className="flex items-center gap-1.5"><BookmarkSimpleIcon size={13} weight="fill" className="text-gold-deep" />{L.run.flagged}</li>
        </ul>
      </div>
      <div className="mt-4 space-y-4">
        {SECTIONS.map((sec) => {
          const list = rows.filter((r) => r.slot.section === sec);
          if (!list.length) return null;
          return (
            <div key={sec}>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink-3">
                <span className="size-2 rounded-full" style={{ background: sectionTone[sec] }} />
                {sec} · {sectionName(sec, lang)}
              </p>
              <ol className="grid grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))] gap-1.5">
                {list.map((r) => {
                  const state = r.ok ? "ok" : r.blank ? "blank" : "bad";
                  return (
                    <li key={r.slot.key}>
                      <button
                        type="button"
                        onClick={() => onPick(r.slot.key)}
                        title={`${fill(L.run.question, { n: r.slot.number })} · ${topicName(r.slot.topic, lang)} · ${state === "ok" ? R.right : state === "bad" ? R.wrong : R.blank}`}
                        className={cn(
                          "relative flex h-11 w-full items-center justify-center gap-1 rounded-lg text-[13px] font-semibold tabular-nums transition-transform hover:-translate-y-0.5",
                          state === "ok" ? "bg-good-soft text-good-ink" : state === "bad" ? "bg-bad-soft text-bad-ink" : "bg-sunken text-ink-3",
                        )}
                      >
                        {r.slot.number}
                        <Mark state={state} />
                        {r.flagged && <BookmarkSimpleIcon size={12} weight="fill" className="absolute -top-1 -right-1 text-gold-deep" aria-hidden="true" />}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-[13px] text-ink-3">{R.sheetHint}</p>
    </section>
  );
}

function Mark({ state, small }: { state: "ok" | "bad" | "blank"; small?: boolean }) {
  const size = small ? 12 : 11;
  const icon = state === "ok" ? <CheckIcon size={size} weight="bold" /> : state === "bad" ? <XIcon size={size} weight="bold" /> : <MinusIcon size={size} weight="bold" />;
  return small ? (
    <span
      className={cn(
        "grid size-4 place-items-center rounded-[4px]",
        state === "ok" ? "bg-good-soft text-good-ink" : state === "bad" ? "bg-bad-soft text-bad-ink" : "bg-sunken text-ink-3",
      )}
    >
      {icon}
    </span>
  ) : (
    <span aria-hidden="true">{icon}</span>
  );
}

/* ── Pieces ──────────────────────────────────────────────────────────────── */

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-surface p-4 shadow-card ring-1 ring-line">
      <p className="truncate text-[13px] font-medium text-ink-3 first-letter:uppercase">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-ink tabular-nums">{value}</p>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-[1.5rem] bg-surface p-5 shadow-card ring-1 ring-line sm:p-6">
      <h2 className="mb-5 font-semibold text-ink">{title}</h2>
      {children}
    </div>
  );
}

/** A name, a bar against its own maximum, and the balls as text. */
function Meter({ label, tally, lang, color }: { label: ReactNode; tally: Tally; lang: Locale; color: string }) {
  const pct = tally.max ? (tally.earned / tally.max) * 100 : 0;
  return (
    <div className="group" title={`${Math.round(pct)}% · ${tally.correct}/${tally.total}`}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="min-w-0 font-medium text-ink-2">{label}</span>
        <span className="shrink-0 font-semibold text-ink tabular-nums">
          {num(tally.earned, lang)}
          <span className="font-medium text-ink-3">/{num(tally.max, lang)}</span>
        </span>
      </div>
      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-sunken">
        <div
          className="h-full animate-reveal rounded-full transition-opacity group-hover:opacity-80 motion-reduce:animate-none"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}

function ReviewRow({
  row,
  L,
  lang,
  answers,
  open,
  onToggle,
}: {
  row: Row;
  L: MilliyLabels;
  lang: Locale;
  answers: Record<string, string>;
  open: boolean;
  onToggle: () => void;
}) {
  const R = L.report;
  const { slot } = row;
  const q = slot.question;
  return (
    <li id={`row-${slot.key}`} className="scroll-mt-20">
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-3 py-3 text-left hover:bg-sunken/60 sm:px-2">
        <span
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-full",
            row.ok ? "bg-good-soft text-good-ink" : row.blank ? "bg-sunken text-ink-3" : "bg-bad-soft text-bad-ink",
          )}
          aria-label={row.ok ? R.right : row.blank ? R.blank : R.wrong}
        >
          {row.ok ? <CheckIcon size={15} weight="bold" /> : row.blank ? <MinusIcon size={15} weight="bold" /> : <XIcon size={15} weight="bold" />}
        </span>
        <span className="w-9 shrink-0 text-sm font-semibold text-ink-3 tabular-nums">{slot.number}</span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="size-2 shrink-0 rounded-full" style={{ background: sectionTone[slot.section] }} />
            <span className="truncate text-sm font-medium text-ink">{q.skill[lang]}</span>
            {row.flagged && <BookmarkSimpleIcon size={14} weight="fill" className="shrink-0 text-gold-deep" />}
          </span>
          <span className="block truncate pl-4 text-xs text-ink-3">{topicName(slot.topic, lang)}</span>
        </span>
        <span className="hidden text-xs font-semibold text-ink-3 tabular-nums sm:block">
          {row.ok ? `+${num(slot.ball, lang)}` : `0/${num(slot.ball, lang)}`}
        </span>
        <CaretDownIcon size={15} className={cn("shrink-0 text-ink-3 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="animate-in space-y-4 pb-5 duration-200 fade-in-0 sm:pl-[5.5rem]">
          <QuestionView q={q} lang={lang} L={L} reveal given={answers} focusItem={slot.item >= 0 ? slot.item : undefined} />
          <Solution q={q} lang={lang} L={L} />
        </div>
      )}
    </li>
  );
}
