"use client";

import Link from "next/link";
import { useCallback, useDeferredValue, useState, type CSSProperties, type ReactNode } from "react";
import {
  ArrowRightIcon,
  CaretDownIcon,
  ChartLineUpIcon,
  ClockIcon,
  PencilSimpleIcon,
  MagnifyingGlassIcon,
  PlayIcon,
  PlusIcon,
  QuestionIcon,
  SquaresFourIcon,
  StackIcon,
  StethoscopeIcon,
  TrashIcon,
  TrendDownIcon,
  TrendUpIcon,
  XIcon,
} from "@phosphor-icons/react";
import { LEVELS, levelSummary } from "@/content/sat/diagnosis";
import { formatBand, sampleTests } from "@/content/sat/engine";
import { satDomains, satQuestions } from "@/content/sat/questions";
import type { SatDifficulty, SatDomain, SatQuestion, SatTest } from "@/content/sat/types";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { cn } from "@/lib/cn";
import { SatBuilder } from "./builder";
import { SatFigureView } from "./figures";
import { MathText } from "./math-text";
import { difficultyLevel, domainTone, testTitle } from "./meta";
import { Modal, pillButton } from "./modal";
import { Pips } from "./pips";
import { attempts, customTests, sessions, useStore } from "./store";
import { SatVocabularies } from "./vocab/teaser";

type Labels = Dictionary["teacher"]["sat"];
const fill = (s: string, n: number | string) => s.replace("{n}", String(n));
const TONE = "var(--color-mod-violet)";

/**
 * The teacher's SAT page: what the adaptive test is, the English words, the tests
 * (samples and the teacher's own), the question bank they come from, and recent results.
 */
export function SatHub({
  labels: L,
  domainTitle,
  locale,
  runBase,
  resultBase,
  diagnosisHref,
  vocabHref,
}: {
  labels: Labels;
  domainTitle: Record<SatDomain, string>;
  locale: Locale;
  runBase: string;
  resultBase: string;
  diagnosisHref: string;
  vocabHref: string;
}) {
  const mine = useStore(customTests);
  const history = useStore(attempts);
  const [building, setBuilding] = useState(false);
  const closeBuilder = useCallback(() => setBuilding(false), []);
  const tests = [...mine, ...sampleTests];

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section
        style={{ "--tone": TONE } as CSSProperties}
        className="relative isolate overflow-hidden rounded-[1.75rem] bg-[linear-gradient(135deg,color-mix(in_oklab,var(--tone)_13%,var(--color-surface)),var(--color-surface)_68%)] ring-1 ring-line"
      >
        <span aria-hidden="true" className="bg-plot absolute inset-0 -z-10 opacity-60 [mask-image:linear-gradient(100deg,transparent_30%,black)]" />
        <span aria-hidden="true" className="absolute -top-24 -right-20 -z-10 size-80 rounded-full bg-[color-mix(in_oklab,var(--tone)_18%,transparent)] blur-3xl" />
        <div className="grid items-center gap-8 p-6 sm:p-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:p-11">
          <div className="animate-rise motion-reduce:animate-none">
            <h1 className="text-[clamp(1.9rem,1.4rem+1.8vw,2.85rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance text-ink">
              {L.title}
            </h1>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link href={`${runBase}/${sampleTests[0].id}`} className={cn(pillButton.dark, "h-12 px-6")}>
                <PlayIcon size={16} weight="fill" /> {L.start}
              </Link>
              <button type="button" onClick={() => setBuilding(true)} className={cn(pillButton.soft, "h-12 px-6")}>
                <PlusIcon size={16} weight="bold" /> {L.build}
              </button>
              <Link href={diagnosisHref} className={cn(pillButton.soft, "h-12 px-6")}>
                <StethoscopeIcon size={17} weight="duotone" /> {L.diagnosis.link}
              </Link>
            </div>
            <dl className="mt-7 flex flex-wrap gap-2">
              {([
                [satQuestions.length, L.stats.questions, <QuestionIcon key="q" size={16} weight="duotone" />],
                [satDomains.length, L.stats.domains, <SquaresFourIcon key="d" size={16} weight="duotone" />],
                [tests.length, L.stats.tests, <StackIcon key="t" size={16} weight="duotone" />],
                [history.length, L.stats.attempts, <ChartLineUpIcon key="r" size={16} weight="duotone" />],
              ] as const).map(([n, label, icon]) => (
                <div key={label} className="inline-flex h-9 items-center gap-2 rounded-full bg-surface/80 pr-3.5 pl-2.5 ring-1 ring-line">
                  <span className="text-(--tone)">{icon}</span>
                  <dd className="text-[15px] font-semibold text-ink tabular-nums">{n}</dd>
                  <dt className="text-[13px] text-ink-3">{label}</dt>
                </div>
              ))}
            </dl>
          </div>
          <Flow L={L} />
        </div>
      </section>

      <SatVocabularies L={L.vocab} href={vocabHref} />

      {/* Tests */}
      <section aria-labelledby="sat-tests">
        <SectionTitle id="sat-tests">{L.tests.title}</SectionTitle>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {tests.map((test, i) => (
            <TestCard
              key={test.id}
              test={test}
              title={testTitle(test, locale)}
              L={L}
              domainTitle={domainTitle}
              href={`${runBase}/${test.id}`}
              delay={i * 60}
            />
          ))}
          <li className="animate-rise motion-reduce:animate-none" style={{ animationDelay: `${tests.length * 60}ms` }}>
            <button
              type="button"
              onClick={() => setBuilding(true)}
              className="group flex h-full min-h-48 w-full flex-col items-center justify-center gap-3 rounded-[1.5rem] border-2 border-dashed border-line-strong p-6 text-center transition-colors hover:border-(--color-mod-violet) hover:bg-surface"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-[color-mix(in_oklab,var(--color-mod-violet)_14%,transparent)] text-(--color-mod-violet) transition-transform group-hover:scale-110">
                <PlusIcon size={22} weight="bold" />
              </span>
              <span className="text-[15px] font-semibold text-ink">{L.tests.newTitle}</span>
            </button>
          </li>
        </ul>
      </section>

      {/* Bank + results */}
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Bank L={L} domainTitle={domainTitle} />
        <div className="space-y-6 lg:sticky lg:top-6">
          <LevelTeaser L={L} href={diagnosisHref} />
          <Attempts L={L} resultBase={resultBase} locale={locale} />
        </div>
      </div>

      {building && (
        <SatBuilder
          onClose={closeBuilder}
          labels={L}
          domainTitle={domainTitle}
          onSave={(test) => {
            customTests.set((list) => [test, ...list]);
            setBuilding(false);
          }}
        />
      )}
    </div>
  );
}

function SectionTitle({ id, children, aside }: { id: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <h2 id={id} className="flex items-center gap-2.5 text-[13px] font-semibold tracking-[0.08em] text-ink-3 uppercase">
        <span aria-hidden="true" className="h-px w-5 bg-line-strong" />
        {children}
      </h2>
      {aside}
    </div>
  );
}

/* ── How it works ─────────────────────────────────────────────────────────── */

function Branch({ tone, icon, title, cap }: { tone: string; icon: ReactNode; title: string; cap: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-2xl bg-surface p-2 pr-2.5 shadow-card ring-1 ring-line sm:gap-2.5 sm:p-2.5 sm:pr-3.5">
      <span className={cn("grid size-8 shrink-0 place-items-center rounded-xl sm:size-9", tone)}>{icon}</span>
      <span className="min-w-0">
        <span className="block text-[13px] leading-tight font-semibold text-ink sm:text-sm">{title}</span>
        <span className="block text-xs font-medium text-ink-3 tabular-nums">{cap}</span>
      </span>
    </div>
  );
}

/** How the test adapts, as a picture: module 1, a fork at 60% correct, the two module 2s. */
function Flow({ L }: { L: Labels }) {
  const f = L.flow;
  return (
    <figure aria-label={f.title} className="animate-rise [animation-delay:120ms] motion-reduce:animate-none">
      <div className="grid grid-cols-[minmax(0,0.85fr)_2.75rem_minmax(0,1.25fr)] items-center sm:grid-cols-[minmax(0,0.9fr)_4.5rem_minmax(0,1.2fr)]">
        <div className="min-w-0 rounded-2xl bg-ink p-3 text-paper shadow-card sm:p-3.5">
          <StackIcon size={22} weight="duotone" />
          <p className="mt-2 text-[15px] font-semibold">{f.module1}</p>
          <p className="text-xs text-paper/70">{f.mixed}</p>
        </div>
        <div className="relative">
        <svg viewBox="0 0 72 120" className="h-28 w-full" aria-hidden="true" preserveAspectRatio="none">
          <path d="M0 60 C 30 60, 36 22, 72 22" fill="none" className="stroke-brand" strokeWidth={2.5} strokeLinecap="round" />
          <path d="M0 60 C 30 60, 36 98, 72 98" fill="none" className="stroke-gold-deep" strokeWidth={2.5} strokeLinecap="round" strokeDasharray="4 5" />
        </svg>
          <span className="absolute top-1 left-1/2 -translate-x-1/2 rounded-full bg-brand px-1.5 py-0.5 text-[10.5px] font-bold whitespace-nowrap text-on-brand shadow-card">
            {f.rule}
          </span>
        </div>
        <div className="grid min-w-0 gap-3">
          <Branch tone="bg-brand-soft text-brand-ink" icon={<TrendUpIcon size={18} weight="bold" />} title={f.harder} cap={f.upTo.replace("{n}", "800")} />
          <Branch tone="bg-gold-soft text-gold-ink" icon={<TrendDownIcon size={18} weight="bold" />} title={f.easier} cap={f.upTo.replace("{n}", "590")} />
        </div>
      </div>
    </figure>
  );
}

/* ── Tests ───────────────────────────────────────────────────────────────── */

function TestCard({
  test,
  title,
  L,
  domainTitle,
  href,
  delay,
}: {
  test: SatTest;
  title: string;
  L: Labels;
  domainTitle: Record<SatDomain, string>;
  href: string;
  delay: number;
}) {
  const running = !!useStore(sessions)[test.id];
  const [asking, setAsking] = useState(false);
  const custom = test.kind === "custom";
  const n = test.module1.length;
  return (
    <li style={{ animationDelay: `${delay}ms` }} className="animate-rise motion-reduce:animate-none">
      <article className="flex h-full flex-col rounded-[1.5rem] bg-surface p-5 shadow-card ring-1 ring-line transition-shadow hover:shadow-card-hover">
        {(custom || running) && (
        <div className="mb-1 flex items-center gap-2">
          {custom && (
            <span className="inline-flex h-6 items-center rounded-full bg-[color-mix(in_oklab,var(--color-mod-violet)_14%,transparent)] px-2.5 text-xs font-semibold text-(--color-mod-violet)">
              {L.tests.custom}
            </span>
          )}
          {running && (
            <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-gold-soft px-2.5 text-xs font-semibold text-gold-ink">
              <span className="size-1.5 animate-pulse rounded-full bg-gold-deep motion-reduce:animate-none" />
              {L.tests.inProgress}
            </span>
          )}
          {custom && (
            <button
              type="button"
              onClick={() => setAsking(true)}
              aria-label={L.tests.delete}
              className="ml-auto grid size-8 place-items-center rounded-full text-ink-3 hover:bg-bad-soft hover:text-bad-ink"
            >
              <TrashIcon size={16} />
            </button>
          )}
        </div>
        )}
        <h3 className="text-[1.2rem] leading-tight font-semibold tracking-[-0.01em] text-ink">{title}</h3>
        <p className="mt-2 flex items-center gap-2 text-[13px] font-medium text-ink-3">
          <span className="flex -space-x-1" aria-hidden="true">
            {test.domains.map((d) => (
              <span key={d} className={cn("size-3 rounded-full ring-2 ring-surface", domainTone[d].dot)} />
            ))}
          </span>
          <span className="truncate">
            {test.domains.length === satDomains.length ? L.tests.allDomains : test.domains.map((d) => domainTitle[d]).join(", ")}
          </span>
        </p>
        <dl className="mt-4 grid grid-cols-3 divide-x divide-line rounded-2xl bg-sunken/70 py-3 text-center">
          {([
            [`2×${n}`, L.tests.modules, <StackIcon key="s" size={15} />],
            [String(test.minutes), L.tests.minutes, <ClockIcon key="c" size={15} />],
            [`${test.threshold}+`, L.tests.routing, <TrendUpIcon key="t" size={15} weight="bold" />],
          ] as const).map(([value, label, icon]) => (
            <div key={label} className="min-w-0 px-1">
              <dd className="text-lg leading-none font-semibold text-ink tabular-nums">{value}</dd>
              <dt className="mt-1.5 flex items-center justify-center gap-1 truncate text-[11.5px] text-ink-3">
                {icon}
                {label}
              </dt>
            </div>
          ))}
        </dl>
        <div className="mt-auto pt-5">
          <Link href={href} className={cn(running ? pillButton.dark : pillButton.primary, "h-10 px-5 text-sm")}>
            {running ? L.tests.resume : L.tests.start}
            <ArrowRightIcon size={15} weight="bold" />
          </Link>
        </div>
      </article>
      <Modal
        open={asking}
        onClose={() => setAsking(false)}
        title={L.tests.deleteTitle}
        actions={
          <>
            <button type="button" className={pillButton.soft} onClick={() => setAsking(false)}>{L.tests.cancel}</button>
            <button
              type="button"
              className={pillButton.danger}
              onClick={() => {
                customTests.set((list) => list.filter((x) => x.id !== test.id));
                setAsking(false);
              }}
            >
              <TrashIcon size={16} /> {L.tests.delete}
            </button>
          </>
        }
      >
        {L.tests.deleteText.replace("{name}", title)}
      </Modal>
    </li>
  );
}

/* ── Question bank ───────────────────────────────────────────────────────── */

const PAGE = 5;

function Bank({ L, domainTitle }: { L: Labels; domainTitle: Record<SatDomain, string> }) {
  const [domain, setDomain] = useState<SatDomain | "all">("all");
  const [level, setLevel] = useState<SatDifficulty | "all">("all");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const q = useDeferredValue(query.trim().toLowerCase());

  const matches = (x: SatQuestion) =>
    (level === "all" || x.difficulty === level) &&
    (!q || x.prompt.toLowerCase().includes(q) || x.skill.toLowerCase().includes(q));
  const list = satQuestions.filter((x) => (domain === "all" || x.domain === domain) && matches(x));
  const count = (d: SatDomain | "all") => satQuestions.filter((x) => (d === "all" || x.domain === d) && matches(x)).length;

  const reset = () => setLimit(PAGE);

  return (
    <section aria-labelledby="sat-bank" className="min-w-0">
      <SectionTitle id="sat-bank">{L.bank.title}</SectionTitle>
      <div className="rounded-[1.5rem] bg-surface p-4 shadow-card ring-1 ring-line sm:p-6">

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative min-w-0 flex-1">
            <MagnifyingGlassIcon size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-3" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                reset();
              }}
              placeholder={L.bank.search}
              aria-label={L.bank.search}
              className="h-11 w-full rounded-full bg-paper pr-10 pl-10 text-[15px] text-ink ring-1 ring-line-strong outline-none placeholder:text-ink-4 focus:ring-2 focus:ring-brand"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="×" className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-ink-3 hover:bg-sunken">
                <XIcon size={14} weight="bold" />
              </button>
            )}
          </label>
          <div className="flex shrink-0 rounded-full bg-sunken p-1" role="radiogroup" aria-label={L.bank.anyDifficulty}>
            {(["all", "easy", "medium", "hard"] as const).map((lv) => (
              <button
                key={lv}
                type="button"
                role="radio"
                aria-checked={level === lv}
                onClick={() => {
                  setLevel(lv);
                  reset();
                }}
                className={cn(
                  "h-9 rounded-full px-3 text-[13px] font-semibold transition-colors",
                  level === lv ? "bg-surface text-ink shadow-card" : "text-ink-3 hover:text-ink",
                )}
              >
                {lv === "all" ? L.bank.anyDifficulty : L.bank.difficulty[lv]}
              </button>
            ))}
          </div>
        </div>

        <div className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist" aria-label={L.bank.title}>
          {(["all", ...satDomains] as const).map((d) => (
            <button
              key={d}
              type="button"
              role="tab"
              aria-selected={domain === d}
              onClick={() => {
                setDomain(d);
                reset();
              }}
              className={cn(
                "inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-[13px] font-semibold transition-colors",
                domain === d ? "bg-ink text-paper" : "text-ink-2 ring-1 ring-line hover:bg-sunken",
              )}
            >
              {d !== "all" && <span className={cn("size-2 rounded-full", domainTone[d].dot)} />}
              {d === "all" ? L.bank.all : domainTitle[d]}
              <span className="tabular-nums opacity-60">{count(d)}</span>
            </button>
          ))}
        </div>

        <ul className="mt-5 space-y-3">
          {list.slice(0, limit).map((x) => (
            <BankItem key={x.id} q={x} L={L} domainTitle={domainTitle} />
          ))}
          {list.length === 0 && <li className="py-12 text-center text-sm text-ink-3">{L.bank.empty}</li>}
        </ul>
        {list.length > limit && (
          <div className="mt-5 flex justify-center">
            <button type="button" onClick={() => setLimit((l) => l + PAGE)} className={cn(pillButton.soft, "h-10 text-sm")}>
              {fill(L.bank.more, Math.min(PAGE, list.length - limit))}
              <CaretDownIcon size={14} weight="bold" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function BankItem({ q, L, domainTitle }: { q: SatQuestion; L: Labels; domainTitle: Record<SatDomain, string> }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="rounded-2xl p-4 ring-1 ring-line transition-shadow hover:ring-line-strong sm:p-5">
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
        <span className={cn("inline-flex h-6 items-center rounded-full px-2.5", domainTone[q.domain].soft)}>{domainTitle[q.domain]}</span>
        <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-sunken px-2.5 text-ink-2">
          <Pips level={difficultyLevel[q.difficulty]} label={L.bank.difficulty[q.difficulty]} />
          {L.bank.difficulty[q.difficulty]}
        </span>
        {!q.choices && (
          <span className="inline-flex h-6 items-center gap-1 rounded-full bg-sunken px-2.5 text-ink-2">
            <PencilSimpleIcon size={13} weight="bold" aria-hidden="true" /> {L.bank.typed}
          </span>
        )}
      </div>

      <div className={cn("mt-3 grid gap-4", q.figure && "sm:grid-cols-[minmax(0,1fr)_12rem]")}>
        <div className="min-w-0">
          <p className="text-[15px] leading-relaxed text-ink"><MathText text={q.prompt} /></p>
          {q.choices && (
            <ol className="mt-3 grid gap-1.5 sm:grid-cols-2">
              {q.choices.map((c, i) => {
                const letter = "ABCD"[i];
                const right = open && letter === q.answer;
                return (
                  <li
                    key={letter}
                    className={cn(
                      "flex items-baseline gap-2 rounded-lg px-2.5 py-1.5 text-sm transition-colors",
                      right ? "bg-good-soft text-good-ink ring-1 ring-good/40" : "bg-paper text-ink-2",
                    )}
                  >
                    <span className="font-bold">{letter}</span>
                    <MathText text={c} />
                  </li>
                );
              })}
            </ol>
          )}
        </div>
        {q.figure && <SatFigureView figure={q.figure} className="self-start p-2 [&_svg]:max-h-40" />}
      </div>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold text-brand hover:bg-brand-tint"
      >
        {open ? L.bank.hideAnswer : L.bank.showAnswer}
        <CaretDownIcon size={13} weight="bold" className={cn("transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="mt-2 animate-in rounded-xl bg-brand-tint p-4 text-[14px] leading-relaxed text-ink-2 ring-1 ring-brand-soft duration-200 fade-in-0">
          <p className="mb-1.5 text-sm font-semibold text-brand-ink">
            {L.bank.answer}: <span className="font-mono">{q.choices ? q.answer : [q.answer, ...(q.accepted ?? [])].join(" / ")}</span>
          </p>
          <MathText text={q.explanation} />
        </div>
      )}
    </li>
  );
}

/* ── Level teaser ─────────────────────────────────────────────────────────── */

function LevelTeaser({ L, href }: { L: Labels; href: string }) {
  const D = L.diagnosis;
  const level = levelSummary(useStore(attempts));
  return (
    <Link
      href={href}
      className="group block rounded-[1.5rem] bg-[linear-gradient(135deg,color-mix(in_oklab,var(--color-mod-violet)_12%,var(--color-surface)),var(--color-surface)_75%)] p-5 shadow-card ring-1 ring-line transition-shadow hover:shadow-card-hover"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-(--color-mod-violet) text-white">
          <StethoscopeIcon size={20} weight="duotone" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold text-ink">{D.link}</span>
          <span className="block truncate text-[13px] text-ink-3">
            {level ? `${D.level.names[level.level.key]} · ${level.score}` : D.linkText}
          </span>
        </span>
        <ArrowRightIcon size={16} weight="bold" className="text-ink-3 transition-transform group-hover:translate-x-0.5" />
      </div>
      {level && (
        <div className="mt-4 flex gap-1" aria-hidden="true">
          {LEVELS.map((l, i) => (
            <span
              key={l.key}
              className={cn(
                "h-2 flex-1 rounded-full",
                i === level.index
                  ? "bg-(--color-mod-violet)"
                  : i < level.index
                    ? "bg-[color-mix(in_oklab,var(--color-mod-violet)_40%,var(--color-surface))]"
                    : "bg-sunken",
              )}
            />
          ))}
        </div>
      )}
    </Link>
  );
}

/* ── Recent results ──────────────────────────────────────────────────────── */

function Attempts({ L, resultBase, locale }: { L: Labels; resultBase: string; locale: Locale }) {
  const list = useStore(attempts);
  const fmt = new Intl.DateTimeFormat(locale === "uz" ? "uz-Latn" : locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  return (
    <section aria-labelledby="sat-results">
      <SectionTitle
        id="sat-results"
        aside={
          list.length > 0 && (
            <button type="button" onClick={() => attempts.set([])} className="text-xs font-semibold text-ink-3 hover:text-bad-ink">
              {L.attempts.clear}
            </button>
          )
        }
      >
        {L.attempts.title}
      </SectionTitle>
      <div className="rounded-[1.5rem] bg-surface p-2 shadow-card ring-1 ring-line">
        {list.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-sunken text-ink-3">
              <ChartLineUpIcon size={24} weight="duotone" />
            </span>
            <p className="mt-3 text-sm leading-relaxed text-ink-3">{L.attempts.empty}</p>
          </div>
        ) : (
          <ul className="max-h-[32rem] divide-y divide-line overflow-y-auto">
            {list.slice(0, 12).map((a) => {
              const harder = a.route === "harder";
              return (
                <li key={a.id}>
                  <Link href={`${resultBase}/${a.id}`} className="group flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-sunken">
                    <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", harder ? "bg-brand-soft text-brand-ink" : "bg-gold-soft text-gold-ink")}>
                      {harder ? <TrendUpIcon size={17} weight="bold" /> : <TrendDownIcon size={17} weight="bold" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink">{a.testTitle}</span>
                      <span className="block truncate text-xs text-ink-3">
                        {fmt.format(a.finishedAt)} · {fill(L.attempts.correct, `${a.correct}/${a.total}`)}
                      </span>
                    </span>
                    <span className="text-right">
                      <span className="block text-[15px] font-semibold text-ink tabular-nums">{formatBand(a.band)}</span>
                      <span className="block text-[11px] font-medium text-ink-3">{harder ? L.attempts.harder : L.attempts.easier}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
