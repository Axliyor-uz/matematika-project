"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useEffectEvent, useMemo, useState, useSyncExternalStore, type CSSProperties } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BookmarkSimpleIcon,
  CaretUpIcon,
  CheckIcon,
  ClockIcon,
  EyeSlashIcon,
  FlagCheckeredIcon,
  SignOutIcon,
} from "@phosphor-icons/react";
import { MathText } from "@/components/sat/math-text";
import { Modal, pillButton } from "@/components/sat/modal";
import { breakdown, cleanTyped, paperSlots, parseNumber, SECTIONS, sectionName, sumBalls, topicName } from "@/content/milliy/engine";
import type { MilliyAttempt, MilliyPaper, MilliySlot } from "@/content/milliy/types";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { MilliyFigureView } from "./figures";
import { LangSwitch } from "./lang-switch";
import { clock, fill, LETTERS, num, sectionTone, TONE, type AllLabels, type MilliyLabels } from "./meta";
import { chosenLang, clearSession, saveAttempt, sessions, useMilliyLang, useStore, type MilliySession } from "./store";

/*
 * The sitting: 45 numbered slots on one clock, free movement between them, a
 * flag for questions to come back to. Every change is saved to this browser
 * at once, so a reload resumes the sitting instead of losing it.
 */

const noop = () => () => {};
const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID().slice(0, 12) : Math.random().toString(36).slice(2, 14);

export function MilliyRunner({
  paper,
  labels,
  locale,
  hubHref,
  resultBase,
}: {
  paper: MilliyPaper;
  labels: AllLabels;
  locale: Locale;
  hubHref: string;
  resultBase: string;
}) {
  const router = useRouter();
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const session = useStore(sessions)[paper.id] as MilliySession | undefined;
  const preferred = useMilliyLang(locale);
  const lang = session?.lang ?? preferred;
  const L = labels[lang];
  const slots = useMemo(() => paperSlots(paper), [paper]);

  const [finishing, setFinishing] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [showTimer, setShowTimer] = useState(true);
  const [nav, setNav] = useState(false);
  const [confirm, setConfirm] = useState<null | "finish" | "exit">(null);

  const update = useCallback(
    (fn: (s: MilliySession) => MilliySession) =>
      sessions.set((map) => (map[paper.id] ? { ...map, [paper.id]: fn(map[paper.id]) } : map)),
    [paper.id],
  );

  const begin = () => {
    const t = Date.now();
    sessions.set((map) => ({
      ...map,
      [paper.id]: { paperId: paper.id, lang, current: 0, startedAt: t, endsAt: t + paper.minutes * 60_000, answers: {}, flagged: [] },
    }));
  };

  const finalize = useCallback(() => {
    const s = sessions.get()[paper.id];
    if (!s || finishing) return;
    setFinishing(true);
    const b = breakdown(slots, s.answers);
    const keys = new Set(slots.map((x) => x.key));
    const attempt: MilliyAttempt = {
      id: newId(),
      paperId: paper.id,
      paperTitle: paper.title,
      full: paper.kind === "full",
      lang: s.lang,
      startedAt: s.startedAt,
      finishedAt: Math.min(Date.now(), s.endsAt),
      answers: Object.fromEntries(Object.entries(s.answers).filter(([k, v]) => keys.has(k) && v.trim())),
      flagged: s.flagged.filter((k) => keys.has(k)),
      score: b.score,
      correct: b.overall.correct,
      total: b.overall.total,
    };
    saveAttempt(attempt);
    clearSession(paper.id);
    router.replace(`${resultBase}/${attempt.id}`);
  }, [finishing, paper, resultBase, router, slots]);

  /* Once a second: move the clock, and finish when time is up. */
  const tick = useEffectEvent(() => {
    const t = Date.now();
    setNow(t);
    const s = sessions.get()[paper.id];
    if (s && s.endsAt <= t) finalize();
  });
  useEffect(() => {
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const goTo = useCallback(
    (i: number) => {
      update((s) => ({ ...s, current: Math.max(0, Math.min(slots.length - 1, i)) }));
      setNav(false);
    },
    [update, slots.length],
  );

  const slot = session ? slots[Math.min(session.current, slots.length - 1)] : undefined;

  const answer = useCallback(
    (value: string) => slot && update((s) => ({ ...s, answers: { ...s.answers, [slot.key]: value } })),
    [slot, update],
  );

  /* Keyboard: letters or 1–6 choose, arrows move. Never while typing. */
  const choiceCount = slot ? (slot.question.type === "choice" ? 4 : slot.question.type === "match" ? slot.question.options.length : 0) : 0;
  useEffect(() => {
    if (!session || !slot) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key === "Escape") return setNav(false);
      if (el.closest("input, textarea, [role=dialog]") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") goTo(session.current + 1);
      else if (e.key === "ArrowLeft") goTo(session.current - 1);
      else if (choiceCount) {
        const i = LETTERS.indexOf(e.key.toUpperCase() as (typeof LETTERS)[number]);
        const n = Number(e.key) - 1;
        const pick = i >= 0 && i < choiceCount ? i : n >= 0 && n < choiceCount ? n : -1;
        if (pick >= 0) answer(LETTERS[pick]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [session, slot, choiceCount, goTo, answer]);

  if (!mounted || finishing) {
    return (
      <div className="grid min-h-dvh place-items-center bg-paper">
        {finishing && (
          <div className="flex flex-col items-center gap-4 text-ink-2">
            <span className="size-10 animate-spin rounded-full border-4 border-brand-soft border-t-brand motion-reduce:animate-none" />
            <p className="text-sm font-medium">{L.run.scoring}</p>
          </div>
        )}
      </div>
    );
  }

  if (!session || !slot) {
    return <Intro paper={paper} slots={slots} L={L} lang={lang} hubHref={hubHref} onBegin={begin} />;
  }

  const R = L.run;
  const secondsLeft = (session.endsAt - now) / 1000;
  const lowTime = secondsLeft <= 10 * 60;
  const answered = (x: MilliySlot) => !!session.answers[x.key]?.trim();
  const isFlagged = (x: MilliySlot) => session.flagged.includes(x.key);
  const flagged = isFlagged(slot);
  const left = slots.filter((x) => !answered(x)).length;
  const last = session.current === slots.length - 1;
  const q = slot.question;
  const value = session.answers[slot.key] ?? "";

  const setLang = (l: Locale) => {
    chosenLang.set(l);
    update((s) => ({ ...s, lang: l }));
  };

  return (
    <div lang={lang} className="flex h-dvh flex-col bg-paper" style={{ "--tone": TONE } as CSSProperties}>
      <header className="relative z-30 shrink-0 border-b border-line bg-surface">
        <div className="flex h-14 items-center gap-3 px-3 sm:px-5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold text-ink">{paper.title[lang]}</p>
            <p className="hidden items-center gap-1.5 truncate text-xs text-ink-3 sm:flex">
              <span className="size-2 rounded-full" style={{ background: sectionTone[slot.section] }} />
              {slot.section} · {sectionName(slot.section, lang)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowTimer((v) => !v)}
            aria-label={showTimer ? R.timeHide : R.timeShow}
            className={cn(
              "flex h-9 items-center gap-1.5 rounded-full px-3.5 font-mono text-[17px] font-semibold tabular-nums transition-colors",
              lowTime && showTimer ? "animate-pulse bg-bad-soft text-bad-ink motion-reduce:animate-none" : "text-ink hover:bg-sunken",
            )}
          >
            {showTimer ? <ClockIcon size={17} weight="bold" aria-hidden="true" /> : <EyeSlashIcon size={17} weight="bold" aria-hidden="true" />}
            {showTimer ? clock(secondsLeft) : R.hidden}
          </button>
          <div className="flex flex-1 items-center justify-end gap-2">
            <LangSwitch value={lang} onChange={setLang} label={R.language} className="hidden md:inline-flex" />
            <button
              type="button"
              onClick={() => setConfirm("exit")}
              title={R.exit}
              className="flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink-2 hover:bg-sunken hover:text-ink"
            >
              <SignOutIcon size={18} />
              <span className="hidden sm:inline">{R.exit}</span>
            </button>
          </div>
        </div>
        {/* Progress: one tick per slot, coloured by state. */}
        <div className="flex gap-0.5 px-3 pb-2 sm:px-5" aria-hidden="true">
          {slots.map((x, i) => (
            <button
              key={x.key}
              type="button"
              tabIndex={-1}
              onClick={() => goTo(i)}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors",
                i === session.current ? "bg-ink" : isFlagged(x) ? "bg-gold-deep" : answered(x) ? "bg-brand" : "bg-line hover:bg-line-strong",
              )}
            />
          ))}
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className={cn("mx-auto px-4 py-6 sm:px-6 md:py-10", q.figure ? "max-w-5xl" : "max-w-2xl")}>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="grid h-10 min-w-10 place-items-center rounded-xl bg-ink px-2.5 text-[17px] font-bold text-paper tabular-nums">{slot.number}</span>
            <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-surface px-2.5 text-xs font-semibold text-ink-2 ring-1 ring-line">
              <span className="size-2 rounded-full" style={{ background: sectionTone[slot.section] }} />
              {slot.section}
            </span>
            <span className="hidden text-[13px] text-ink-3 sm:inline">
              {topicName(slot.topic, lang)} · {num(slot.ball, lang)} {L.stats.balls}
            </span>
            <button
              type="button"
              onClick={() =>
                update((s) => ({ ...s, flagged: flagged ? s.flagged.filter((k) => k !== slot.key) : [...s.flagged, slot.key] }))
              }
              aria-pressed={flagged}
              className={cn(
                "ml-auto inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13.5px] font-semibold transition-colors",
                flagged ? "bg-gold-soft text-gold-ink" : "text-ink-2 ring-1 ring-line hover:bg-sunken",
              )}
            >
              <BookmarkSimpleIcon size={17} weight={flagged ? "fill" : "regular"} className={flagged ? "text-gold-deep" : undefined} />
              {flagged ? R.flagged : R.flag}
            </button>
          </div>

          <div className={cn("mt-6 grid gap-6", q.figure && "md:grid-cols-[minmax(0,1fr)_18rem]")}>
            <div className="min-w-0">
              <div className="text-[17px] leading-[1.7] text-ink">
                <MathText text={q.prompt[lang]} />
              </div>

              {q.type === "choice" && (
                <ChoiceList
                  options={q.choices}
                  value={value}
                  onPick={answer}
                  className="mt-6 grid gap-3"
                />
              )}

              {q.type === "match" && (
                <>
                  <p className="mt-5 text-xs font-semibold tracking-wide text-ink-3 uppercase">{R.options}</p>
                  <ol className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {q.options.map((o, i) => (
                      <li key={i} className="flex items-center gap-2 rounded-xl bg-surface px-3 py-2 ring-1 ring-line">
                        <span className="text-sm font-bold text-ink-3">{LETTERS[i]}</span>
                        <MathText text={o} className="text-ink" />
                      </li>
                    ))}
                  </ol>
                  <ul className="mt-5 space-y-2">
                    {q.items.map((it, i) => {
                      const key = `${q.id}.${i}`;
                      const here = i === slot.item;
                      const picked = session.answers[key];
                      const index = slots.findIndex((x) => x.key === key);
                      return (
                        <li key={key}>
                          <button
                            type="button"
                            onClick={() => goTo(index)}
                            className={cn(
                              "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                              here ? "bg-surface ring-2 ring-ink shadow-card" : "ring-1 ring-line hover:bg-surface",
                            )}
                          >
                            <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-sunken text-xs font-bold text-ink tabular-nums">
                              {slots[index]?.number}
                            </span>
                            <span className="min-w-0 flex-1 text-[15px] text-ink">
                              <MathText text={it.prompt[lang]} />
                            </span>
                            <span className={cn("grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold", picked ? "bg-brand text-on-brand" : "border-2 border-dashed border-ink-4 text-ink-4")}>
                              {picked || "?"}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="mt-5 text-sm font-semibold text-ink-2">
                    {fill(R.question, { n: slot.number })}: {R.pick}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {q.options.map((_, i) => {
                      const letter = LETTERS[i];
                      const on = value === letter;
                      return (
                        <button
                          key={letter}
                          type="button"
                          onClick={() => answer(on ? "" : letter)}
                          aria-pressed={on}
                          className={cn(
                            "grid size-12 place-items-center rounded-xl border-2 text-base font-bold transition-[border-color,background-color]",
                            on ? "border-brand bg-brand text-on-brand" : "border-line-strong bg-surface text-ink hover:border-ink/40",
                          )}
                        >
                          {letter}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {q.type === "open" && <OpenAnswer value={value} onChange={answer} R={R} />}
            </div>
            {q.figure && (
              <div className="md:sticky md:top-4 md:self-start">
                <MilliyFigureView figure={q.figure} label={q.skill[lang]} />
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="relative z-30 shrink-0 border-t border-line bg-surface">
        <div className="relative z-10 flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-5">
          <div className="flex flex-1 justify-start">
            <button type="button" onClick={() => goTo(session.current - 1)} disabled={session.current === 0} className={cn(pillButton.soft, "px-4")}>
              <ArrowLeftIcon size={16} weight="bold" />
              <span className="hidden sm:inline">{R.prev}</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => setNav((v) => !v)}
            aria-expanded={nav}
            className="flex h-10 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-semibold text-paper hover:bg-ink/85"
          >
            {fill(R.of, { n: slot.number, m: slots.length })}
            <CaretUpIcon size={14} weight="bold" className={cn("transition-transform", !nav && "rotate-180")} />
          </button>
          <div className="flex flex-1 justify-end gap-2">
            {last ? (
              <button type="button" onClick={() => setConfirm("finish")} className={cn(pillButton.primary, "px-5")}>
                <FlagCheckeredIcon size={17} weight="bold" /> {R.finish}
              </button>
            ) : (
              <button type="button" onClick={() => goTo(session.current + 1)} className={cn(pillButton.primary, "px-5")}>
                <span className="hidden sm:inline">{R.next}</span>
                <ArrowRightIcon size={16} weight="bold" />
              </button>
            )}
          </div>
        </div>

        {nav && (
          <>
            <div className="fixed inset-0 z-0" onClick={() => setNav(false)} aria-hidden="true" />
            <div
              role="dialog"
              aria-label={R.navigator}
              className="absolute bottom-[calc(100%+0.75rem)] left-1/2 z-20 max-h-[70dvh] w-[min(40rem,calc(100vw-1.5rem))] -translate-x-1/2 animate-in overflow-y-auto rounded-[1.25rem] bg-surface p-5 shadow-pop ring-1 ring-line duration-150 fade-in-0 slide-in-from-bottom-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                <h2 className="font-semibold text-ink">{R.navigator}</h2>
                <Legend R={R} />
              </div>
              <div className="mt-4 space-y-4">
                {SECTIONS.map((sec) => {
                  const list = slots.map((x, i) => ({ x, i })).filter(({ x }) => x.section === sec);
                  if (!list.length) return null;
                  return (
                    <div key={sec}>
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink-3">
                        <span className="size-2 rounded-full" style={{ background: sectionTone[sec] }} />
                        {sec} · {sectionName(sec, lang)}
                      </p>
                      <ol className="grid grid-cols-6 gap-2 sm:grid-cols-10">
                        {list.map(({ x, i }) => (
                          <li key={x.key} className="relative">
                            <button
                              type="button"
                              onClick={() => goTo(i)}
                              aria-label={`${fill(R.question, { n: x.number })}, ${answered(x) ? R.answered : R.unanswered}${isFlagged(x) ? `, ${R.flagged}` : ""}`}
                              className={cn(
                                "relative grid h-10 w-full place-items-center rounded-lg text-sm font-semibold tabular-nums transition-[background-color,translate] hover:-translate-y-0.5",
                                answered(x) ? "bg-brand text-on-brand" : "border-2 border-dashed border-ink-4 text-ink-2 hover:bg-sunken",
                                i === session.current && "ring-2 ring-ink ring-offset-2 ring-offset-surface",
                              )}
                            >
                              {x.number}
                              {isFlagged(x) && <BookmarkSimpleIcon size={13} weight="fill" className="absolute -top-1 -right-1 text-gold-deep" aria-hidden="true" />}
                            </button>
                          </li>
                        ))}
                      </ol>
                    </div>
                  );
                })}
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <p className="text-sm text-ink-3">
                  {slots.length - left}/{slots.length} · {R.answered.toLowerCase()}
                </p>
                <button type="button" onClick={() => { setNav(false); setConfirm("finish"); }} className={cn(pillButton.primary, "h-10 text-sm")}>
                  <FlagCheckeredIcon size={16} weight="bold" /> {R.finish}
                </button>
              </div>
            </div>
          </>
        )}
      </footer>

      <Modal
        open={confirm === "exit"}
        onClose={() => setConfirm(null)}
        title={R.exitTitle}
        actions={
          <>
            <button
              type="button"
              className={pillButton.danger}
              onClick={() => {
                clearSession(paper.id);
                router.push(hubHref);
              }}
            >
              {R.discard}
            </button>
            <Link href={hubHref} className={pillButton.dark}>{R.saveExit}</Link>
          </>
        }
      >
        {R.exitText}
      </Modal>
      <Modal
        open={confirm === "finish"}
        onClose={() => setConfirm(null)}
        title={R.finishTitle}
        actions={
          <>
            <button type="button" className={pillButton.soft} onClick={() => setConfirm(null)}>{R.keep}</button>
            <button
              type="button"
              autoFocus
              className={pillButton.primary}
              onClick={() => {
                setConfirm(null);
                finalize();
              }}
            >
              {R.submit}
            </button>
          </>
        }
      >
        {left > 0 ? fill(R.finishLeft, { n: left }) : R.finishAll}
      </Modal>
    </div>
  );
}

/* ── Pieces ─────────────────────────────────────────────────────────────── */

function ChoiceList({ options, value, onPick, className }: { options: readonly string[]; value: string; onPick: (v: string) => void; className?: string }) {
  return (
    <ul className={className}>
      {options.map((choice, i) => {
        const letter = LETTERS[i];
        const selected = value === letter;
        return (
          <li key={letter}>
            <button
              type="button"
              onClick={() => onPick(selected ? "" : letter)}
              aria-pressed={selected}
              className={cn(
                "flex min-h-14 w-full items-center gap-3.5 rounded-xl border-2 px-3.5 py-2.5 text-left transition-[border-color,background-color,box-shadow]",
                selected ? "border-brand bg-brand-tint shadow-[0_0_0_3px_var(--color-brand-soft)]" : "border-line-strong bg-surface hover:border-ink/40",
              )}
            >
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-full border-2 text-sm font-bold transition-colors",
                  selected ? "border-brand bg-brand text-on-brand" : "border-ink/70 text-ink",
                )}
              >
                {letter}
              </span>
              <span className="min-w-0 flex-1 text-[17px] text-ink">
                <MathText text={choice} />
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function OpenAnswer({ value, onChange, R }: { value: string; onChange: (v: string) => void; R: MilliyLabels["run"] }) {
  const parsed = parseNumber(value);
  const tex = value.replace(",", "{,}").replace(/^(-?)([^/]*)\/(.*)$/, (_, s, a, b) => `${s}\\dfrac{${a || "\\square"}}{${b || "\\square"}}`);
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-[minmax(0,16rem)_1fr] sm:items-start">
      <div>
        <label htmlFor="milliy-open" className="text-sm font-semibold text-ink-2">{R.yourAnswer}</label>
        <input
          id="milliy-open"
          value={value}
          onChange={(e) => onChange(cleanTyped(e.target.value))}
          inputMode="decimal"
          autoComplete="off"
          aria-invalid={!!value && parsed === null}
          aria-describedby="milliy-open-hint"
          className="mt-2 h-14 w-full rounded-xl border-2 border-ink/70 bg-surface px-4 font-mono text-xl font-semibold text-ink outline-none focus:border-brand focus:shadow-[0_0_0_3px_var(--color-brand-soft)] aria-invalid:border-bad"
        />
        <p id="milliy-open-hint" className="mt-2 text-[13px] text-ink-3">{R.typeHint}</p>
      </div>
      <div className="flex min-h-[6.5rem] flex-col justify-center rounded-xl bg-surface p-4 ring-1 ring-line sm:mt-7">
        <p className="text-xs font-semibold tracking-wide text-ink-3 uppercase">{R.preview}</p>
        <p className="mt-1 text-2xl text-ink">
          {!value ? "—" : parsed === null ? <span className="text-base text-bad-ink">{R.invalid}</span> : <MathText text={`$${tex}$`} />}
        </p>
      </div>
    </div>
  );
}

function Legend({ R }: { R: MilliyLabels["run"] }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-3">
      <li className="flex items-center gap-1.5"><span className="size-3 rounded-[3px] ring-2 ring-ink ring-offset-1" />{R.current}</li>
      <li className="flex items-center gap-1.5"><span className="size-3 rounded-[3px] border border-dashed border-ink-3" />{R.unanswered}</li>
      <li className="flex items-center gap-1.5"><span className="size-3 rounded-[3px] bg-brand" />{R.answered}</li>
      <li className="flex items-center gap-1.5"><BookmarkSimpleIcon size={13} weight="fill" className="text-gold-deep" />{R.flagged}</li>
    </ul>
  );
}

function Intro({
  paper,
  slots,
  L,
  lang,
  hubHref,
  onBegin,
}: {
  paper: MilliyPaper;
  slots: MilliySlot[];
  L: MilliyLabels;
  lang: Locale;
  hubHref: string;
  onBegin: () => void;
}) {
  const R = L.run;
  const kind = { "Y-1": L.anatomy.choice, "Y-2": L.anatomy.match, O: L.anatomy.open } as const;
  return (
    <div lang={lang} className="min-h-dvh bg-paper" style={{ "--tone": TONE } as CSSProperties}>
      <div className="mx-auto flex max-w-3xl flex-col px-5 py-8 sm:py-14">
        <Link href={hubHref} className="inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-ink-2 hover:bg-sunken">
          <ArrowLeftIcon size={15} weight="bold" /> {R.back}
        </Link>
        <div className="mt-6 animate-rise motion-reduce:animate-none">
          <p className="text-sm font-semibold text-brand">
            {L.title} · {L.eyebrow}
          </p>
          <h1 className="mt-1.5 text-[clamp(1.9rem,1.4rem+1.8vw,2.7rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-ink">{paper.title[lang]}</h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-2">{fill(R.introText, { n: slots.length, m: paper.minutes })}</p>
        </div>

        <ol className="mt-8 grid gap-3 sm:grid-cols-3">
          {SECTIONS.map((sec, i) => {
            const list = slots.filter((s) => s.section === sec);
            if (!list.length) return null;
            return (
              <li
                key={sec}
                style={{ animationDelay: `${80 + i * 70}ms` }}
                className="animate-rise rounded-2xl bg-surface p-4 shadow-card ring-1 ring-line motion-reduce:animate-none"
              >
                <span className="inline-flex h-8 items-center gap-2 rounded-lg px-2.5 text-sm font-bold text-ink" style={{ background: `color-mix(in oklab, ${sectionTone[sec]} 18%, var(--color-surface))` }}>
                  <span className="size-2 rounded-full" style={{ background: sectionTone[sec] }} />
                  {sec}
                </span>
                <p className="mt-3 font-semibold text-ink">{sectionName(sec, lang)}</p>
                <p className="mt-0.5 text-sm text-ink-3">
                  №{list[0].number}–{list[list.length - 1].number} · {kind[sec]}
                </p>
                <p className="mt-2 text-sm font-semibold text-ink-2 tabular-nums">
                  {fill(L.anatomy.total, { n: num(sumBalls(list), lang) })}
                </p>
              </li>
            );
          })}
        </ol>

        <div className="mt-6 grid gap-4 sm:grid-cols-[auto_1fr]">
          <div className="rounded-2xl bg-surface p-5 ring-1 ring-line">
            <h2 className="font-semibold text-ink">{R.language}</h2>
            <LangSwitch value={lang} onChange={(l) => chosenLang.set(l)} label={R.language} className="mt-3" />
          </div>
          <div className="rounded-2xl bg-surface p-5 ring-1 ring-line">
            <h2 className="font-semibold text-ink">{R.rules}</h2>
            <ul className="mt-3 space-y-2 text-sm text-ink-2">
              {R.rulesList.map((rule) => (
                <li key={rule} className="flex gap-2.5">
                  <CheckIcon size={16} weight="bold" className="mt-0.5 shrink-0 text-brand" />
                  {rule}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button type="button" autoFocus onClick={onBegin} className={cn(pillButton.primary, "h-12 px-7 text-base")}>
            {R.begin} <ArrowRightIcon size={17} weight="bold" />
          </button>
          <p className="text-sm text-ink-3">{R.beginHint}</p>
        </div>
      </div>
    </div>
  );
}
