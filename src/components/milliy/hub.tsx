"use client";

import Link from "next/link";
import { useDeferredValue, useState, type CSSProperties, type ReactNode } from "react";
import {
  ArrowRightIcon,
  BooksIcon,
  CaretDownIcon,
  ChartLineUpIcon,
  ClockIcon,
  LightningIcon,
  MagnifyingGlassIcon,
  PlayIcon,
  QuestionIcon,
  SealCheckIcon,
  XIcon,
} from "@phosphor-icons/react";
import { CertificateArt } from "@/components/art/certificate-art";
import {
  allSlots,
  bank,
  gradeFor,
  paperSlots,
  SECTIONS,
  sectionName,
  sumBalls,
  TOPICS,
  topicName,
} from "@/content/milliy/engine";
import type { MilliyPaper, MilliyQuestion, MilliySection, MilliyTopic } from "@/content/milliy/types";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { pillButton } from "@/components/sat/modal";
import { LangSwitch } from "./lang-switch";
import { fill, num, sectionTone, stamp, TONE, type AllLabels, type MilliyLabels } from "./meta";
import { QuestionView, Solution } from "./question";
import { attempts, chosenLang, sessions, useMilliyLang, useStore } from "./store";

const full = bank.papers.find((p) => p.kind === "full") ?? bank.papers[0];
const quick = bank.papers.find((p) => p.kind === "mini");
const fullSlots = paperSlots(full);

/**
 * The teacher's Milliy sertifikat page: what the paper looks like, how a
 * score turns into a certificate grade, the papers, the question bank and
 * recent results. Everything comes from milliy-math.json.
 */
export function MilliyHub({
  labels,
  locale,
  runBase,
  resultBase,
}: {
  labels: AllLabels;
  locale: Locale;
  runBase: string;
  resultBase: string;
}) {
  const lang = useMilliyLang(locale);
  const L = labels[lang];
  const history = useStore(attempts);
  const lastFull = history.find((a) => a.full);

  return (
    <div lang={lang} className="space-y-12" style={{ "--tone": TONE } as CSSProperties}>
      {/* Hero */}
      <section className="relative isolate overflow-hidden rounded-[1.75rem] bg-[linear-gradient(135deg,color-mix(in_oklab,var(--tone)_13%,var(--color-surface)),var(--color-surface)_68%)] ring-1 ring-line">
        <span aria-hidden="true" className="bg-plot absolute inset-0 -z-10 opacity-60 [mask-image:linear-gradient(100deg,transparent_30%,black)]" />
        <span aria-hidden="true" className="absolute -top-24 -right-20 -z-10 size-80 rounded-full bg-[color-mix(in_oklab,var(--tone)_18%,transparent)] blur-3xl" />
        <div className="grid items-center gap-6 p-6 sm:p-9 lg:grid-cols-[minmax(0,1fr)_19rem] lg:p-11">
          <div className="animate-rise motion-reduce:animate-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex h-7 items-center gap-2 rounded-full bg-surface/80 px-3 text-[13px] font-semibold text-ink-2 ring-1 ring-line">
                <SealCheckIcon size={15} weight="fill" className="text-(--tone)" />
                {L.eyebrow}
              </span>
              <LangSwitch value={lang} onChange={(l) => chosenLang.set(l)} label={L.language} />
            </div>
            <h1 className="mt-4 text-[clamp(1.9rem,1.4rem+1.8vw,2.85rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance text-ink">
              {L.title}
            </h1>
            <p className="mt-3 max-w-xl text-[15.5px] leading-relaxed text-ink-2">{L.lead}</p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link href={`${runBase}/${full.id}`} className={cn(pillButton.dark, "h-12 px-6")}>
                <PlayIcon size={16} weight="fill" /> {L.start}
              </Link>
              {quick && (
                <Link href={`${runBase}/${quick.id}`} className={cn(pillButton.soft, "h-12 px-6")}>
                  <LightningIcon size={17} weight="duotone" /> {L.quick}
                </Link>
              )}
            </div>
            <dl className="mt-7 flex flex-wrap gap-2">
              {([
                [fullSlots.length, L.stats.questions, <QuestionIcon key="q" size={16} weight="duotone" />],
                [full.minutes, L.stats.minutes, <ClockIcon key="m" size={16} weight="duotone" />],
                [sumBalls(fullSlots), L.stats.balls, <ChartLineUpIcon key="b" size={16} weight="duotone" />],
                [TOPICS.length, L.stats.topics, <BooksIcon key="t" size={16} weight="duotone" />],
              ] as const).map(([n, label, icon]) => (
                <div key={label} className="inline-flex h-9 items-center gap-2 rounded-full bg-surface/80 pr-3.5 pl-2.5 ring-1 ring-line">
                  <span className="text-(--tone)">{icon}</span>
                  <dd className="text-[15px] font-semibold text-ink tabular-nums">{n}</dd>
                  <dt className="text-[13px] text-ink-3">{label}</dt>
                </div>
              ))}
            </dl>
          </div>
          <div className="hidden animate-rise [animation-delay:120ms] motion-reduce:animate-none lg:block">
            <CertificateArt />
          </div>
        </div>
      </section>

      <Anatomy L={L} lang={lang} />

      <GradeLadder L={L} lang={lang} score={lastFull?.score} />

      {/* Papers */}
      <section aria-labelledby="milliy-papers">
        <SectionTitle id="milliy-papers">{L.papers.title}</SectionTitle>
        <ul className="grid gap-4 md:grid-cols-2">
          {bank.papers.map((p, i) => (
            <PaperCard key={p.id} paper={p} L={L} lang={lang} href={`${runBase}/${p.id}`} delay={i * 70} />
          ))}
        </ul>
      </section>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Bank L={L} lang={lang} />
        <div className="lg:sticky lg:top-6">
          <Attempts L={L} lang={lang} resultBase={resultBase} />
        </div>
      </div>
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

/* ── The paper, cell by cell ─────────────────────────────────────────────── */

function Anatomy({ L, lang }: { L: MilliyLabels; lang: Locale }) {
  const A = L.anatomy;
  const kind: Record<MilliySection, string> = { "Y-1": A.choice, "Y-2": A.match, O: A.open };
  const topicMax = TOPICS.map((t) => ({ t, max: sumBalls(fullSlots.filter((s) => s.topic === t)) }));
  const biggest = Math.max(...topicMax.map((x) => x.max));

  return (
    <section aria-labelledby="milliy-anatomy">
      <SectionTitle id="milliy-anatomy">{A.title}</SectionTitle>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="rounded-[1.5rem] bg-surface p-5 shadow-card ring-1 ring-line sm:p-6">
          <div className="space-y-5">
            {SECTIONS.map((sec) => {
              const slots = fullSlots.filter((s) => s.section === sec);
              const balls = [...new Set(slots.map((s) => s.ball))].map((b) => num(b, lang)).join(" / ");
              return (
                <div key={sec}>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                      <span className="size-2.5 rounded-full" style={{ background: sectionTone[sec] }} />
                      {sec} · {sectionName(sec, lang)}
                    </span>
                    <span className="text-[13px] text-ink-3">
                      {fill(A.questions, { n: slots.length })} · {kind[sec]} · {fill(A.each, { n: balls })} ·{" "}
                      <span className="font-semibold text-ink-2">{fill(A.total, { n: num(sumBalls(slots), lang) })}</span>
                    </span>
                  </div>
                  <ol className="mt-2.5 flex flex-wrap gap-1.5">
                    {slots.map((s) => (
                      <li key={s.key} tabIndex={0} className="group relative outline-none">
                        <span
                          className="grid size-8 place-items-center rounded-lg text-[12px] font-semibold text-ink tabular-nums transition-transform group-hover:-translate-y-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:outline-2 group-focus-visible:outline-ink sm:size-9"
                          style={{
                            background: `color-mix(in oklab, ${sectionTone[sec]} ${s.ball > 2 ? 26 : 14}%, var(--color-surface))`,
                            boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${sectionTone[sec]} 45%, transparent)`,
                          }}
                        >
                          {s.number}
                        </span>
                        <span
                          role="tooltip"
                          className="pointer-events-none absolute bottom-[calc(100%+6px)] left-1/2 z-20 hidden w-max max-w-56 -translate-x-1/2 rounded-xl bg-ink px-3 py-2 text-xs text-paper shadow-pop group-hover:block group-focus-visible:block"
                        >
                          <span className="block font-semibold">{fill(A.question, { n: s.number })} · {num(s.ball, lang)} {L.stats.balls}</span>
                          <span className="block text-paper/75">{topicName(s.topic, lang)}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              );
            })}
          </div>
          <p className="mt-5 text-[13px] text-ink-3">{A.hint}</p>
        </div>

        {/* Points by topic: a meter list, one hue, in syllabus order. */}
        <div className="rounded-[1.5rem] bg-surface p-5 shadow-card ring-1 ring-line sm:p-6">
          <h3 className="mb-4 font-semibold text-ink">{A.topicsTitle}</h3>
          <ul className="space-y-3">
            {topicMax.map(({ t, max }) => (
              <li key={t} className="group" title={`${topicName(t, lang)}: ${num(max, lang)}`}>
                <div className="flex items-baseline justify-between gap-3 text-[13px]">
                  <span className="min-w-0 truncate text-ink-2">{topicName(t, lang)}</span>
                  <span className="shrink-0 font-semibold text-ink tabular-nums">{num(max, lang)}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-sunken">
                  <div
                    className="h-full animate-reveal rounded-full bg-(--tone) transition-opacity group-hover:opacity-80 motion-reduce:animate-none"
                    style={{ width: `${(max / biggest) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ── Score → certificate grade ───────────────────────────────────────────── */

/** The grades as a ladder: one teal ramp, light to dark, with "no certificate" in grey. */
function GradeLadder({ L, lang, score }: { L: MilliyLabels; lang: Locale; score?: number }) {
  const G = L.grades;
  const steps = [...bank.grades].reverse(); // C … A+
  const current = score === undefined ? undefined : gradeFor(score)?.grade ?? null;
  const tiles = [
    { key: "none", name: "—", sub: G.none, shade: 0 },
    ...steps.map((g, i) => ({ key: g.grade, name: g.grade, sub: fill(G.from, { n: g.min }), shade: 18 + i * 14 })),
  ];

  return (
    <section aria-labelledby="milliy-grades">
      <SectionTitle id="milliy-grades">{G.title}</SectionTitle>
      <div className="rounded-[1.5rem] bg-surface p-5 shadow-card ring-1 ring-line sm:p-6">
        <ol className="grid grid-cols-7 items-end gap-1.5 sm:gap-2.5">
          {tiles.map((t, i) => {
            const here = current !== undefined && (current === null ? t.key === "none" : t.key === current);
            return (
              <li key={t.key} className="flex flex-col items-center gap-2">
                <span
                  className={cn("text-[11px] font-semibold text-ink tabular-nums transition-opacity", here ? "opacity-100" : "opacity-0")}
                  aria-hidden={!here}
                >
                  {score !== undefined && here ? num(score, lang) : "·"}
                </span>
                <span
                  className={cn(
                    "grid w-full place-items-center rounded-xl text-[15px] font-bold text-ink transition-shadow sm:text-lg",
                    here && "shadow-[0_0_0_2px_var(--color-surface),0_0_0_4px_var(--color-ink)]",
                  )}
                  style={{
                    height: `${2.6 + i * 0.55}rem`,
                    background: t.shade ? `color-mix(in oklab, var(--tone) ${t.shade}%, var(--color-surface))` : "var(--color-sunken)",
                  }}
                >
                  {t.name}
                </span>
                <span className="text-center text-[11px] leading-tight text-ink-3 sm:text-xs">{t.sub}</span>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 text-[13px] text-ink-3">{G.note}</p>
      </div>
    </section>
  );
}

/* ── Papers ──────────────────────────────────────────────────────────────── */

function PaperCard({ paper, L, lang, href, delay }: { paper: MilliyPaper; L: MilliyLabels; lang: Locale; href: string; delay: number }) {
  const running = !!useStore(sessions)[paper.id];
  const last = useStore(attempts).find((a) => a.paperId === paper.id);
  const slots = paperSlots(paper);
  const P = L.papers;
  const isFull = paper.kind === "full";
  const grade = last && isFull ? gradeFor(last.score)?.grade ?? "—" : null;

  return (
    <li style={{ animationDelay: `${delay}ms` }} className="animate-rise motion-reduce:animate-none">
      <article className="flex h-full flex-col rounded-[1.5rem] bg-surface p-5 shadow-card ring-1 ring-line transition-shadow hover:shadow-card-hover sm:p-6">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-[color-mix(in_oklab,var(--tone)_14%,transparent)] px-2.5 text-xs font-semibold text-ink-2">
            {isFull ? <SealCheckIcon size={13} weight="fill" className="text-(--tone)" /> : <LightningIcon size={13} weight="fill" className="text-(--tone)" />}
            {isFull ? P.full : P.mini}
          </span>
          {running && (
            <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-gold-soft px-2.5 text-xs font-semibold text-gold-ink">
              <span className="size-1.5 animate-pulse rounded-full bg-gold-deep motion-reduce:animate-none" />
              {P.inProgress}
            </span>
          )}
        </div>
        <h3 className="mt-3 text-[1.25rem] leading-tight font-semibold tracking-[-0.01em] text-ink">{paper.title[lang]}</h3>

        {/* Section mix: a thin segmented bar; the legend below carries the numbers. */}
        <div className="mt-4 flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
          {SECTIONS.map((sec) => {
            const n = slots.filter((s) => s.section === sec).length;
            return n ? <span key={sec} style={{ flexGrow: n, background: sectionTone[sec] }} /> : null;
          })}
        </div>
        <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-3">
          {SECTIONS.map((sec) => {
            const n = slots.filter((s) => s.section === sec).length;
            return n ? (
              <li key={sec} className="flex items-center gap-1.5">
                <span className="size-2 rounded-full" style={{ background: sectionTone[sec] }} />
                {sec} <span className="font-semibold text-ink-2 tabular-nums">{n}</span>
              </li>
            ) : null;
          })}
        </ul>

        <dl className="mt-4 grid grid-cols-3 divide-x divide-line rounded-2xl bg-sunken/70 py-3 text-center">
          {([
            [String(slots.length), P.questions],
            [String(paper.minutes), P.minutes],
            [num(sumBalls(slots), lang), P.balls],
          ] as const).map(([value, label]) => (
            <div key={label} className="min-w-0 px-1">
              <dd className="text-lg leading-none font-semibold text-ink tabular-nums">{value}</dd>
              <dt className="mt-1.5 truncate text-[11.5px] text-ink-3">{label}</dt>
            </div>
          ))}
        </dl>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <Link href={href} className={cn(running ? pillButton.dark : pillButton.primary, "h-10 px-5 text-sm")}>
            {running ? P.resume : P.start}
            <ArrowRightIcon size={15} weight="bold" />
          </Link>
          {last && (
            <span className="text-right text-xs text-ink-3">
              {P.last}
              <span className="block text-[15px] font-semibold text-ink tabular-nums">
                {num(last.score, lang)}
                {grade && <span className="ml-1.5 rounded-md bg-sunken px-1.5 py-0.5 text-xs">{grade}</span>}
              </span>
            </span>
          )}
        </div>
      </article>
    </li>
  );
}

/* ── Question bank ───────────────────────────────────────────────────────── */

const PAGE = 6;

function Bank({ L, lang }: { L: MilliyLabels; lang: Locale }) {
  const B = L.bank;
  const [topic, setTopic] = useState<MilliyTopic | "all">("all");
  const [section, setSection] = useState<MilliySection | "all">("all");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const q = useDeferredValue(query.trim().toLowerCase());

  const matches = (x: MilliyQuestion) =>
    (section === "all" || x.section === section) &&
    (!q || x.prompt[lang].toLowerCase().includes(q) || x.skill[lang].toLowerCase().includes(q));
  const list = bank.questions.filter((x) => (topic === "all" || x.topic === topic) && matches(x));
  const count = (t: MilliyTopic | "all") => bank.questions.filter((x) => (t === "all" || x.topic === t) && matches(x)).length;
  const reset = () => setLimit(PAGE);

  return (
    <section aria-labelledby="milliy-bank" className="min-w-0">
      <SectionTitle id="milliy-bank">{B.title}</SectionTitle>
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
              placeholder={B.search}
              aria-label={B.search}
              className="h-11 w-full rounded-full bg-paper pr-10 pl-10 text-[15px] text-ink ring-1 ring-line-strong outline-none placeholder:text-ink-4 focus:ring-2 focus:ring-brand"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="×" className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-ink-3 hover:bg-sunken">
                <XIcon size={14} weight="bold" />
              </button>
            )}
          </label>
          <div className="flex shrink-0 rounded-full bg-sunken p-1" role="radiogroup" aria-label={B.allSections}>
            {(["all", ...SECTIONS] as const).map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={section === s}
                onClick={() => {
                  setSection(s);
                  reset();
                }}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition-colors",
                  section === s ? "bg-surface text-ink shadow-card" : "text-ink-3 hover:text-ink",
                )}
              >
                {s !== "all" && <span className="size-2 rounded-full" style={{ background: sectionTone[s] }} />}
                {s === "all" ? B.allSections : s}
              </button>
            ))}
          </div>
        </div>

        <div className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist" aria-label={B.title}>
          {(["all", ...TOPICS] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={topic === t}
              onClick={() => {
                setTopic(t);
                reset();
              }}
              className={cn(
                "inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-[13px] font-semibold transition-colors",
                topic === t ? "bg-ink text-paper" : "text-ink-2 ring-1 ring-line hover:bg-sunken",
              )}
            >
              {t === "all" ? B.all : topicName(t, lang)}
              <span className="tabular-nums opacity-60">{count(t)}</span>
            </button>
          ))}
        </div>

        <ul className="mt-5 space-y-3">
          {list.slice(0, limit).map((x) => (
            <BankItem key={x.id} q={x} L={L} lang={lang} />
          ))}
          {list.length === 0 && <li className="py-12 text-center text-sm text-ink-3">{B.empty}</li>}
        </ul>
        {list.length > limit && (
          <div className="mt-5 flex justify-center">
            <button type="button" onClick={() => setLimit((l) => l + PAGE)} className={cn(pillButton.soft, "h-10 text-sm")}>
              {fill(B.more, { n: Math.min(PAGE, list.length - limit) })}
              <CaretDownIcon size={14} weight="bold" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function BankItem({ q, L, lang }: { q: MilliyQuestion; L: MilliyLabels; lang: Locale }) {
  const [open, setOpen] = useState(false);
  const slots = allSlots.filter((s) => s.question.id === q.id);
  const numbers = slots.length > 1 ? `${slots[0].number}–${slots[slots.length - 1].number}` : String(slots[0]?.number ?? "");
  const balls = sumBalls(slots);
  return (
    <li className="rounded-2xl p-4 ring-1 ring-line transition-shadow hover:ring-line-strong sm:p-5">
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
        <span className="inline-flex h-6 items-center rounded-full bg-ink px-2.5 text-paper tabular-nums">№ {numbers}</span>
        <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-sunken px-2.5 text-ink-2">
          <span className="size-2 rounded-full" style={{ background: sectionTone[q.section] }} />
          {q.section}
        </span>
        <span className="inline-flex h-6 items-center rounded-full bg-sunken px-2.5 text-ink-2">{topicName(q.topic, lang)}</span>
        <span className="text-ink-3">{q.skill[lang]}</span>
        <span className="ml-auto text-ink-3 tabular-nums">
          {num(balls, lang)} {L.stats.balls}
        </span>
      </div>
      <div className="mt-3">
        <QuestionView q={q} lang={lang} L={L} reveal={open} />
      </div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold text-brand hover:bg-brand-tint"
      >
        {open ? L.bank.hide : L.bank.show}
        <CaretDownIcon size={13} weight="bold" className={cn("transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="mt-2 animate-in duration-200 fade-in-0">
          {q.type === "open" && (
            <p className="mb-2 text-sm font-semibold text-brand-ink">
              {L.bank.answer}: <span className="font-mono">{[q.answer, ...(q.accepted ?? [])].join(" · ")}</span>
            </p>
          )}
          <Solution q={q} lang={lang} L={L} />
        </div>
      )}
    </li>
  );
}

/* ── Recent results ──────────────────────────────────────────────────────── */

function Attempts({ L, lang, resultBase }: { L: MilliyLabels; lang: Locale; resultBase: string }) {
  const list = useStore(attempts);
  const A = L.attempts;
  return (
    <section aria-labelledby="milliy-results">
      <SectionTitle
        id="milliy-results"
        aside={
          list.length > 0 && (
            <button type="button" onClick={() => attempts.set([])} className="text-xs font-semibold text-ink-3 hover:text-bad-ink">
              {A.clear}
            </button>
          )
        }
      >
        {A.title}
      </SectionTitle>
      <div className="rounded-[1.5rem] bg-surface p-2 shadow-card ring-1 ring-line">
        {list.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-sunken text-ink-3">
              <ChartLineUpIcon size={24} weight="duotone" />
            </span>
            <p className="mt-3 text-sm leading-relaxed text-ink-3">{A.empty}</p>
          </div>
        ) : (
          <ul className="max-h-[32rem] divide-y divide-line overflow-y-auto">
            {list.slice(0, 12).map((a) => {
              const grade = a.full ? gradeFor(a.score)?.grade ?? "—" : null;
              return (
                <li key={a.id}>
                  <Link href={`${resultBase}/${a.id}`} className="group flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-sunken">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[color-mix(in_oklab,var(--tone)_16%,var(--color-surface))] text-sm font-bold text-ink">
                      {grade ?? <LightningIcon size={17} weight="fill" className="text-(--tone)" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink">{a.paperTitle[lang]}</span>
                      <span className="block truncate text-xs text-ink-3">
                        {stamp(a.finishedAt)} · {fill(A.correct, { n: `${a.correct}/${a.total}` })}
                      </span>
                    </span>
                    <span className="text-[15px] font-semibold text-ink tabular-nums">{num(a.score, lang)}</span>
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
