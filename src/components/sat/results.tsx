"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  ArrowCounterClockwiseIcon,
  ArrowLeftIcon,
  BookmarkSimpleIcon,
  CaretDownIcon,
  CheckIcon,
  LightbulbIcon,
  MinusIcon,
  TrendDownIcon,
  TrendUpIcon,
  XIcon,
} from "@phosphor-icons/react";
import { formatBand, isCorrect } from "@/content/sat/engine";
import { satDomains, satQuestion } from "@/content/sat/questions";
import type { SatAttempt, SatDifficulty, SatQuestion } from "@/content/sat/types";
import { cn } from "@/lib/cn";
import { SatFigureView } from "./figures";
import { MathText } from "./math-text";
import { difficultyLevel, difficultyName, domainName, domainTone } from "./meta";
import { pillButton } from "./modal";
import { Pips } from "./pips";
import { attempts, useStore } from "./store";

/* The score report after a sitting. English, like the test itself. */

const noop = () => () => {};
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

type Row = { q: SatQuestion; n: number; module: 1 | 2; given: string; ok: boolean; blank: boolean; flagged: boolean; secs: number };
type Filter = "all" | "wrong" | "blank" | "flagged";

export function SatResults({ attemptId, hubHref, runBase }: { attemptId: string; hubHref: string; runBase: string }) {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const list = useStore(attempts);
  const attempt = list.find((a) => a.id === attemptId);

  if (!mounted) return <div className="min-h-dvh bg-paper" />;
  if (!attempt) {
    return (
      <div className="grid min-h-dvh place-items-center bg-paper p-6 text-center">
        <div>
          <h1 className="text-xl font-semibold text-ink">This report isn&apos;t on this device</h1>
          <p className="mt-2 text-ink-2">Results are kept in the browser where the test was taken.</p>
          <Link href={hubHref} className={cn(pillButton.dark, "mt-6")}>Back to SAT</Link>
        </div>
      </div>
    );
  }
  return <Report attempt={attempt} hubHref={hubHref} runBase={runBase} />;
}

function Report({ attempt, hubHref, runBase }: { attempt: SatAttempt; hubHref: string; runBase: string }) {
  const rows = useMemo<Row[]>(() => {
    const make = (ids: string[], module: 1 | 2) =>
      ids.flatMap((id, i) => {
        const q = satQuestion(id);
        if (!q) return [];
        const given = attempt.answers[id] ?? "";
        return [{
          q,
          n: i + 1,
          module,
          given,
          ok: isCorrect(q, given),
          blank: !given.trim(),
          flagged: attempt.flagged.includes(id),
          secs: attempt.seconds[id] ?? 0,
        }];
      });
    return [...make(attempt.module1, 1), ...make(attempt.module2, 2)];
  }, [attempt]);

  const [filter, setFilter] = useState<Filter>("all");
  const shown = rows.filter((r) =>
    filter === "all" ? true : filter === "wrong" ? !r.ok && !r.blank : filter === "blank" ? r.blank : r.flagged,
  );

  const m1 = rows.filter((r) => r.module === 1);
  const m2 = rows.filter((r) => r.module === 2);
  const time = rows.reduce((s, r) => s + r.secs, 0);
  const pct = Math.round((attempt.correct / Math.max(1, attempt.total)) * 100);
  const harder = attempt.route === "harder";
  const date = new Date(attempt.finishedAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  const counts: Record<Filter, number> = {
    all: rows.length,
    wrong: rows.filter((r) => !r.ok && !r.blank).length,
    blank: rows.filter((r) => r.blank).length,
    flagged: rows.filter((r) => r.flagged).length,
  };

  return (
    <div className="min-h-dvh bg-paper pb-16">
      <header className="sticky top-0 z-20 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href={hubHref} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-ink-2 hover:bg-sunken">
            <ArrowLeftIcon size={15} weight="bold" /> SAT
          </Link>
          <p className="min-w-0 truncate text-sm font-semibold text-ink">{attempt.testTitle}</p>
          <Link href={`${runBase}/${attempt.testId}`} className={cn(pillButton.soft, "h-9 px-4 text-sm")}>
            <ArrowCounterClockwiseIcon size={15} weight="bold" /> Retake
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 pt-6 sm:px-6 sm:pt-10">
        {/* Score */}
        <section className="relative isolate animate-rise overflow-hidden rounded-[1.75rem] bg-[linear-gradient(135deg,color-mix(in_oklab,var(--color-mod-violet)_12%,var(--color-surface)),var(--color-surface)_70%)] p-6 ring-1 ring-line motion-reduce:animate-none sm:p-9">
          <span aria-hidden="true" className="bg-plot absolute inset-0 -z-10 opacity-50 [mask-image:linear-gradient(100deg,transparent_40%,black)]" />
          <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:items-end">
            <div>
              <p className="text-sm font-semibold text-ink-3">Estimated SAT Math score · {date}</p>
              <p className="mt-2 text-[clamp(3rem,2rem+4vw,4.75rem)] leading-none font-semibold tracking-[-0.04em] text-ink tabular-nums">
                {formatBand(attempt.band)}
              </p>
              <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                <span className={cn("inline-flex h-7 items-center gap-1.5 rounded-full px-3 font-semibold", harder ? "bg-brand-soft text-brand-ink" : "bg-gold-soft text-gold-ink")}>
                  {harder ? <TrendUpIcon size={15} weight="bold" /> : <TrendDownIcon size={15} weight="bold" />}
                  {harder ? "Harder" : "Easier"} Module 2
                </span>
                <span className="text-ink-3">{attempt.correct} of {attempt.total} correct ({pct}%)</span>
              </p>
            </div>
            <ScaleTrack band={attempt.band} />
          </div>
          <p className="mt-6 max-w-2xl text-[13px] leading-relaxed text-ink-3">
            An estimate from a published practice-test conversion curve, scaled to this test&apos;s length — not an official
            College Board score. {harder ? "" : "The easier Module 2 caps the estimate at 590, as on the real test: more correct answers in Module 1 open the harder route and the top of the scale."}
          </p>
        </section>

        {/* Numbers */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Module 1" value={`${m1.filter((r) => r.ok).length}/${m1.length}`} />
          <Stat label="Module 2" value={`${m2.filter((r) => r.ok).length}/${m2.length}`} />
          <Stat label="Time used" value={mmss(time)} />
          <Stat label="Per question" value={mmss(time / Math.max(1, rows.length))} hint="average" />
        </section>

        {/* Breakdown */}
        <section className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <Panel title="By domain">
            <ul className="space-y-4">
              {satDomains.map((d) => {
                const r = rows.filter((x) => x.q.domain === d);
                if (!r.length) return null;
                const ok = r.filter((x) => x.ok).length;
                return (
                  <li key={d}>
                    <Bar label={domainName[d]} ok={ok} total={r.length} tone={domainTone[d].bar} />
                  </li>
                );
              })}
            </ul>
          </Panel>
          <Panel title="By difficulty">
            <ul className="space-y-4">
              {(["easy", "medium", "hard"] as SatDifficulty[]).map((lv) => {
                const r = rows.filter((x) => x.q.difficulty === lv);
                if (!r.length) return null;
                return (
                  <li key={lv}>
                    <Bar label={difficultyName[lv]} ok={r.filter((x) => x.ok).length} total={r.length} tone="bg-ink" />
                  </li>
                );
              })}
            </ul>
            <SlowestHint rows={rows} />
          </Panel>
        </section>

        {/* Questions */}
        <section className="rounded-[1.5rem] bg-surface p-4 shadow-card ring-1 ring-line sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-tight text-ink">Question review</h2>
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter questions">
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
                  {{ all: "All", wrong: "Incorrect", blank: "Omitted", flagged: "Marked" }[f]}
                  <span className="ml-1.5 tabular-nums opacity-70">{counts[f]}</span>
                </button>
              ))}
            </div>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {shown.map((r) => <ReviewRow key={r.q.id} row={r} />)}
            {shown.length === 0 && <li className="py-10 text-center text-sm text-ink-3">Nothing here.</li>}
          </ul>
        </section>
      </main>
    </div>
  );
}

function ScaleTrack({ band }: { band: { lower: number; upper: number } }) {
  const x = (v: number) => ((v - 200) / 600) * 100;
  const left = x(band.lower);
  const width = Math.max(1.6, x(band.upper) - left);
  return (
    <div aria-hidden="true">
      <div className="relative h-4 rounded-full bg-[linear-gradient(90deg,var(--color-bad-soft),var(--color-gold-soft)_45%,var(--color-brand-soft))] ring-1 ring-line">
        <span
          className="absolute -inset-y-1.5 animate-fade rounded-full bg-ink shadow-[0_0_0_3px_var(--color-surface)]"
          style={{ left: `${left}%`, width: `${width}%` }}
        />
      </div>
      <div className="mt-2 flex justify-between text-[11px] font-medium text-ink-3 tabular-nums">
        {[200, 300, 400, 500, 600, 700, 800].map((v) => <span key={v}>{v}</span>)}
      </div>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl bg-surface p-4 shadow-card ring-1 ring-line">
      <p className="text-[13px] font-medium text-ink-3">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-ink tabular-nums">
        {value}
        {hint && <span className="ml-1.5 text-xs font-medium text-ink-4">{hint}</span>}
      </p>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[1.5rem] bg-surface p-5 shadow-card ring-1 ring-line sm:p-6">
      <h2 className="mb-5 font-semibold text-ink">{title}</h2>
      {children}
    </div>
  );
}

function Bar({ label, ok, total, tone }: { label: string; ok: number; total: number; tone: string }) {
  const pct = Math.round((ok / total) * 100);
  return (
    <>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium text-ink-2">{label}</span>
        <span className="font-semibold text-ink tabular-nums">{ok}/{total}</span>
      </div>
      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-sunken">
        <div className={cn("h-full animate-reveal motion-reduce:animate-none rounded-full", tone)} style={{ width: `${pct}%` }} />
      </div>
    </>
  );
}

/** Names the question that took longest, if it was well above the average. */
function SlowestHint({ rows }: { rows: Row[] }) {
  if (rows.length < 3) return null;
  const avg = rows.reduce((s, r) => s + r.secs, 0) / rows.length;
  const slow = [...rows].sort((a, b) => b.secs - a.secs)[0];
  if (!slow || slow.secs < avg * 1.8 || slow.secs < 60) return null;
  return (
    <p className="mt-6 flex gap-2.5 rounded-xl bg-gold-soft p-3 text-[13px] leading-relaxed text-gold-ink">
      <LightbulbIcon size={18} weight="duotone" className="mt-0.5 shrink-0" />
      Module {slow.module}, question {slow.n} took {mmss(slow.secs)}, more than twice the average. On test day, mark a
      question like this and come back to it.
    </p>
  );
}

function ReviewRow({ row }: { row: Row }) {
  const [open, setOpen] = useState(false);
  const { q } = row;
  const correctText = q.choices ? `${q.answer}` : q.answer;
  return (
    <li>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 py-3 text-left hover:bg-sunken/60 sm:px-2"
      >
        <span
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-full",
            row.ok ? "bg-good-soft text-good-ink" : row.blank ? "bg-sunken text-ink-3" : "bg-bad-soft text-bad-ink",
          )}
          aria-label={row.ok ? "Correct" : row.blank ? "Omitted" : "Incorrect"}
        >
          {row.ok ? <CheckIcon size={15} weight="bold" /> : row.blank ? <MinusIcon size={15} weight="bold" /> : <XIcon size={15} weight="bold" />}
        </span>
        <span className="w-14 shrink-0 text-xs font-semibold text-ink-3 tabular-nums">M{row.module} · {row.n}</span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className={cn("size-2 shrink-0 rounded-full", domainTone[q.domain].dot)} />
            <span className="truncate text-sm font-medium text-ink">{q.skill}</span>
            {row.flagged && <BookmarkSimpleIcon size={14} weight="fill" className="shrink-0 text-bad" />}
          </span>
        </span>
        <Pips level={difficultyLevel[q.difficulty]} label={difficultyName[q.difficulty]} />
        <span className="hidden w-12 text-right text-xs text-ink-3 tabular-nums sm:block">{mmss(row.secs)}</span>
        <CaretDownIcon size={15} className={cn("shrink-0 text-ink-3 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="animate-in pb-5 duration-200 fade-in-0 sm:pl-[6.25rem]">
          <div className={cn("grid gap-5", q.figure && "lg:grid-cols-[minmax(0,1fr)_16rem]")}>
            <div>
              <p className="text-[15px] leading-relaxed text-ink"><MathText text={q.prompt} /></p>
              {q.choices ? (
                <ul className="mt-3 space-y-1.5">
                  {q.choices.map((c, i) => {
                    const letter = "ABCD"[i];
                    const right = letter === q.answer;
                    const picked = letter === row.given;
                    return (
                      <li
                        key={letter}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm ring-1",
                          right ? "bg-good-soft ring-good/40" : picked ? "bg-bad-soft ring-bad/30" : "ring-line",
                        )}
                      >
                        <span className={cn("font-bold", right ? "text-good-ink" : picked ? "text-bad-ink" : "text-ink-3")}>{letter}</span>
                        <span className="flex-1 text-ink"><MathText text={c} /></span>
                        {right && <span className="text-xs font-semibold text-good-ink">Correct</span>}
                        {picked && !right && <span className="text-xs font-semibold text-bad-ink">Your answer</span>}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <dl className="mt-3 flex flex-wrap gap-3 text-sm">
                  <div className={cn("rounded-lg px-3 py-2 ring-1", row.ok ? "bg-good-soft ring-good/40" : row.blank ? "ring-line" : "bg-bad-soft ring-bad/30")}>
                    <dt className="text-xs text-ink-3">Your answer</dt>
                    <dd className="font-mono font-semibold text-ink">{row.given || "—"}</dd>
                  </div>
                  <div className="rounded-lg bg-good-soft px-3 py-2 ring-1 ring-good/40">
                    <dt className="text-xs text-ink-3">Correct answer</dt>
                    <dd className="font-mono font-semibold text-ink">{[correctText, ...(q.accepted ?? [])].join(" or ")}</dd>
                  </div>
                </dl>
              )}
            </div>
            {q.figure && <SatFigureView figure={q.figure} />}
          </div>
          <div className="mt-4 rounded-xl bg-brand-tint p-4 text-[14px] leading-relaxed text-ink-2 ring-1 ring-brand-soft">
            <p className="mb-1 text-xs font-semibold tracking-wide text-brand-ink uppercase">Explanation</p>
            <MathText text={q.explanation} />
          </div>
        </div>
      )}
    </li>
  );
}
