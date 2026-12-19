"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BookmarkSimpleIcon,
  CalculatorIcon,
  CaretUpIcon,
  CheckIcon,
  ClockIcon,
  EyeSlashIcon,
  FunctionIcon,
  MapPinIcon,
  SignOutIcon,
  TextStrikethroughIcon,
} from "@phosphor-icons/react";
import { cleanTyped, isCorrect, parseNumber, scoreBand, testQuestions } from "@/content/sat/engine";
import type { SatAttempt, SatQuestion, SatTest } from "@/content/sat/types";
import { cn } from "@/lib/cn";
import { SatFigureView } from "./figures";
import { MathText } from "./math-text";
import { difficultyName, domainName } from "./meta";
import { Modal, pillButton } from "./modal";
import { SatReference } from "./reference";
import { clearSession, saveAttempt, sessions, useStore, type SatSession } from "./store";

const SatCalculator = dynamic(() => import("./calculator"), { ssr: false });

/*
 * The adaptive sitting, built to feel like the digital SAT: module 1, then a
 * harder or easier module 2 depending on module 1, each on its own clock.
 * The chrome is English, as on test day. Every change is saved to this
 * browser at once, so a reload resumes the sitting instead of losing it.
 */

const LETTERS = ["A", "B", "C", "D"] as const;
const FONT = [15, 17, 19, 21, 24];
const noop = () => () => {};

const clock = (s: number) => {
  const v = Math.max(0, Math.ceil(s));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}`;
};

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID().slice(0, 12)
    : Math.random().toString(36).slice(2, 14);

export function SatRunner({
  test,
  title,
  hubHref,
  resultBase,
}: {
  test: SatTest;
  title: string;
  hubHref: string;
  /** Results live at `${resultBase}/${attemptId}`. */
  resultBase: string;
}) {
  const router = useRouter();
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const all = useStore(sessions);
  const session = all[test.id] as SatSession | undefined;
  const qs = useMemo(() => testQuestions(test), [test]);

  const [finishing, setFinishing] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [showTimer, setShowTimer] = useState(true);
  const [calc, setCalc] = useState(false);
  const [reference, setReference] = useState(false);
  const [nav, setNav] = useState(false);
  const [crossMode, setCrossMode] = useState(false);
  const [font, setFont] = useState(1);
  const [confirm, setConfirm] = useState<null | "submit" | "exit">(null);

  const update = useCallback(
    (fn: (s: SatSession) => SatSession) =>
      sessions.set((map) => (map[test.id] ? { ...map, [test.id]: fn(map[test.id]) } : map)),
    [test.id],
  );

  /* Time on each question: counted from when it is shown until the student leaves it. */
  const shown = useRef({ id: "", at: 0 });
  const flushTime = (s: SatSession): SatSession => {
    const { id, at } = shown.current;
    if (!id) return s;
    shown.current = { id, at: Date.now() };
    return { ...s, seconds: { ...s.seconds, [id]: (s.seconds[id] ?? 0) + (Date.now() - at) / 1000 } };
  };

  const inModule2 = session?.phase === "module2" || session?.phase === "review2";
  const items: SatQuestion[] = !session
    ? []
    : inModule2
      ? session.route === "harder"
        ? qs.harder
        : qs.easier
      : qs.module1;
  const active = session?.phase === "module1" || session?.phase === "module2";
  const q = active ? items[session!.current] : undefined;
  const secondsLeft = session ? (session.endsAt - now) / 1000 : 0;

  useEffect(() => {
    shown.current = { id: q?.id ?? "", at: Date.now() };
  }, [q?.id]);

  const begin = () => {
    const now = Date.now();
    sessions.set((map) => ({
      ...map,
      [test.id]: {
        testId: test.id,
        phase: "module1",
        route: null,
        current: 0,
        endsAt: now + test.minutes * 60_000,
        startedAt: now,
        answers: {},
        flagged: [],
        crossed: {},
        seconds: {},
      },
    }));
  };

  const finishModule1 = useCallback(() => {
    update((s) => {
      const correct = qs.module1.filter((x) => isCorrect(x, s.answers[x.id])).length;
      return { ...flushTime(s), phase: "transition", route: correct >= test.threshold ? "harder" : "easier" };
    });
    setNav(false);
  }, [qs.module1, test.threshold, update]);

  const finalize = useCallback(() => {
    const s0 = sessions.get()[test.id];
    if (!s0 || finishing) return;
    setFinishing(true);
    const s = flushTime(s0);
    const route = s.route ?? "easier";
    const m2 = route === "harder" ? qs.harder : qs.easier;
    const both = [...qs.module1, ...m2];
    const correct = both.filter((x) => isCorrect(x, s.answers[x.id])).length;
    const ids = new Set(both.map((x) => x.id));
    const keep = <T,>(rec: Record<string, T>) => Object.fromEntries(Object.entries(rec).filter(([k]) => ids.has(k)));
    const attempt: SatAttempt = {
      id: newId(),
      testId: test.id,
      testTitle: title,
      startedAt: s.startedAt,
      finishedAt: Date.now(),
      route,
      module1: qs.module1.map((x) => x.id),
      module2: m2.map((x) => x.id),
      answers: keep(s.answers),
      flagged: s.flagged.filter((id) => ids.has(id)),
      seconds: Object.fromEntries(Object.entries(keep(s.seconds)).map(([k, v]) => [k, Math.round(v)])),
      correct,
      total: both.length,
      band: scoreBand(route, correct, both.length),
    };
    saveAttempt(attempt);
    clearSession(test.id);
    router.replace(`${resultBase}/${attempt.id}`);
  }, [finishing, qs, resultBase, router, test.id, title]);

  /* Once a second: move the clock, and end the module when time is up, as on test day. */
  const tick = useEffectEvent(() => {
    const t = Date.now();
    setNow(t);
    const s = sessions.get()[test.id];
    if (!s || s.phase === "transition" || s.endsAt > t) return;
    if (s.phase === "module1" || s.phase === "review1") finishModule1();
    else finalize();
  });
  useEffect(() => {
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const goTo = useCallback(
    (index: number) => {
      update((s) => ({ ...flushTime(s), current: index }));
      setNav(false);
    },
    [update],
  );

  const toReview = useCallback(() => {
    update((s) => ({ ...flushTime(s), phase: s.phase === "module1" ? "review1" : "review2" }));
    setNav(false);
  }, [update]);

  const step = useCallback(
    (delta: number) => {
      if (!session) return;
      const next = session.current + delta;
      if (next < 0) return;
      if (next >= items.length) toReview();
      else goTo(next);
    },
    [session, items.length, goTo, toReview],
  );

  const choose = useCallback(
    (value: string) => q && update((s) => ({ ...s, answers: { ...s.answers, [q.id]: value } })),
    [q, update],
  );

  /* Keyboard: A–D choose, arrows move. Never while typing in a field. */
  useEffect(() => {
    if (!active || !q) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key === "Escape") return setNav(false);
      if (el.closest("input, textarea, [role=dialog]") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else if (q.choices) {
        const k = e.key.toUpperCase();
        const i = LETTERS.indexOf(k as (typeof LETTERS)[number]);
        const n = ["1", "2", "3", "4"].indexOf(e.key);
        const letter = i >= 0 ? LETTERS[i] : n >= 0 ? LETTERS[n] : null;
        if (letter) choose(letter);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, q, step, choose]);

  if (!mounted || finishing) {
    return (
      <div className="grid min-h-dvh place-items-center bg-paper">
        {finishing && <Scoring />}
      </div>
    );
  }

  /* ── Before the start ─────────────────────────────────────────────────── */
  if (!session) return <Intro test={test} title={title} hubHref={hubHref} onBegin={begin} />;

  const moduleLabel = `Module ${inModule2 ? 2 : 1}`;
  const lowTime = secondsLeft <= 5 * 60;

  /* ── Between the modules ──────────────────────────────────────────────── */
  if (session.phase === "transition") {
    return (
      <div className="grid min-h-dvh place-items-center bg-paper p-6">
        <div className="w-full max-w-md animate-rise text-center motion-reduce:animate-none">
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-brand-soft text-brand">
            <CheckIcon size={30} weight="bold" />
          </span>
          <h1 className="mt-6 text-2xl font-semibold tracking-tight text-ink">Module 1 complete</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
            Module 2 adapts to how you did in Module 1. Your Module 1 score stays hidden until the end, just like on
            test day. You get {test.minutes} minutes for {qs.easier.length} questions.
          </p>
          <button
            type="button"
            autoFocus
            className={cn(pillButton.primary, "mt-8")}
            onClick={() =>
              update((s) => ({ ...s, phase: "module2", current: 0, endsAt: Date.now() + test.minutes * 60_000 }))
            }
          >
            Start Module 2 <ArrowRightIcon size={16} weight="bold" />
          </button>
        </div>
      </div>
    );
  }

  const answered = (x: SatQuestion) => !!session.answers[x.id]?.trim();
  const isFlagged = (x: SatQuestion) => session.flagged.includes(x.id);

  const header = (
    <header className="relative z-30 shrink-0 border-b-2 border-dashed border-line-strong bg-surface">
      <div className="flex h-14 items-center gap-3 px-3 sm:px-5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold text-ink">
            {moduleLabel}: <span className="font-medium">Math</span>
          </p>
          <p className="hidden truncate text-xs text-ink-3 sm:block">{title}</p>
        </div>

        <div className="flex flex-col items-center">
          <button
            type="button"
            onClick={() => setShowTimer((v) => !v)}
            aria-label={showTimer ? "Hide time" : "Show time"}
            className={cn(
              "flex h-9 items-center gap-1.5 rounded-full px-3.5 font-mono text-[17px] font-semibold tabular-nums transition-colors",
              lowTime && showTimer ? "animate-pulse bg-bad-soft text-bad-ink motion-reduce:animate-none" : "text-ink hover:bg-sunken",
            )}
          >
            {showTimer ? <ClockIcon size={17} weight="bold" aria-hidden="true" /> : <EyeSlashIcon size={17} weight="bold" aria-hidden="true" />}
            {showTimer ? clock(secondsLeft) : "Hidden"}
          </button>
        </div>

        <div className="flex flex-1 items-center justify-end gap-1">
          <div className="hidden items-center rounded-full ring-1 ring-line sm:flex" role="group" aria-label="Text size">
            <button type="button" onClick={() => setFont((f) => Math.max(0, f - 1))} disabled={font === 0} className="h-9 rounded-l-full px-2.5 text-[13px] font-semibold text-ink-2 hover:bg-sunken disabled:opacity-35" aria-label="Smaller text">A−</button>
            <button type="button" onClick={() => setFont((f) => Math.min(FONT.length - 1, f + 1))} disabled={font === FONT.length - 1} className="h-9 rounded-r-full px-2.5 text-[16px] font-semibold text-ink-2 hover:bg-sunken disabled:opacity-35" aria-label="Larger text">A+</button>
          </div>
          <Tool label="Calculator" on={calc} onClick={() => setCalc((v) => !v)}><CalculatorIcon size={20} /></Tool>
          <Tool label="Reference" on={reference} onClick={() => setReference((v) => !v)}><FunctionIcon size={20} /></Tool>
          <Tool label="Exit" onClick={() => setConfirm("exit")}><SignOutIcon size={20} /></Tool>
        </div>
      </div>
      <ProgressStrip
        items={items}
        current={active ? session.current : -1}
        answered={answered}
        flagged={isFlagged}
        onPick={(i) => (active ? goTo(i) : update((s) => ({ ...s, phase: inModule2 ? "module2" : "module1", current: i })))}
      />
    </header>
  );

  const overlays = (
    <>
      {calc && <SatCalculator onClose={() => setCalc(false)} />}
      {reference && <SatReference onClose={() => setReference(false)} />}
      <Modal
        open={confirm === "exit"}
        onClose={() => setConfirm(null)}
        title="Leave the test?"
        actions={
          <>
            <button
              type="button"
              className={pillButton.danger}
              onClick={() => {
                clearSession(test.id);
                router.push(hubHref);
              }}
            >
              Discard sitting
            </button>
            <Link href={hubHref} className={pillButton.dark}>Save and exit</Link>
          </>
        }
      >
        Your answers are saved on this device and the clock keeps running. Open the test again to continue where you
        stopped.
      </Modal>
    </>
  );

  /* ── Review page at the end of a module ───────────────────────────────── */
  if (session.phase === "review1" || session.phase === "review2") {
    const left = items.filter((x) => !answered(x)).length;
    const marked = items.filter(isFlagged).length;
    return (
      <div className="flex min-h-dvh flex-col bg-paper">
        {header}
        <main className="flex-1 overflow-y-auto px-4 py-10">
          <div className="mx-auto max-w-2xl animate-rise text-center motion-reduce:animate-none">
            <h1 className="text-2xl font-semibold tracking-tight text-ink">Check your work</h1>
            <p className="mt-2 text-[15px] text-ink-2">
              You can go back to any question before the time runs out. Once you submit, this module is closed.
            </p>
          </div>
          <div className="mx-auto mt-8 max-w-2xl rounded-[1.5rem] bg-surface p-5 shadow-card ring-1 ring-line sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <h2 className="font-semibold text-ink">{moduleLabel}: Math questions</h2>
              <Legend />
            </div>
            <QuestionGrid
              items={items}
              answered={answered}
              flagged={isFlagged}
              onPick={(i) => update((s) => ({ ...s, phase: inModule2 ? "module2" : "module1", current: i }))}
            />
          </div>
          <div className="mx-auto mt-6 flex max-w-2xl flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-3">
              {items.length - left} of {items.length} answered
              {marked > 0 && ` · ${marked} marked for review`}
            </p>
            <button type="button" className={pillButton.primary} onClick={() => setConfirm("submit")}>
              Submit {moduleLabel} <ArrowRightIcon size={16} weight="bold" />
            </button>
          </div>
        </main>
        {overlays}
        <Modal
          open={confirm === "submit"}
          onClose={() => setConfirm(null)}
          title={`Submit ${moduleLabel}?`}
          actions={
            <>
              <button type="button" className={pillButton.soft} onClick={() => setConfirm(null)}>Keep working</button>
              <button
                type="button"
                autoFocus
                className={pillButton.primary}
                onClick={() => {
                  setConfirm(null);
                  if (inModule2) finalize();
                  else finishModule1();
                }}
              >
                {inModule2 ? "Submit and see score" : "Submit module"}
              </button>
            </>
          }
        >
          {left > 0
            ? `${left} question${left === 1 ? " is" : "s are"} still unanswered. There is no penalty for guessing, so answer every question.`
            : "Every question has an answer. You can't return to this module after submitting."}
        </Modal>
      </div>
    );
  }

  /* ── A question ───────────────────────────────────────────────────────── */
  if (!q) return null;
  const crossed = new Set(session.crossed[q.id] ?? []);
  const value = session.answers[q.id] ?? "";
  const flagged = isFlagged(q);
  const size = FONT[font];

  const toggleCross = (letter: string) =>
    update((s) => {
      const set = new Set(s.crossed[q.id] ?? []);
      if (set.has(letter)) set.delete(letter);
      else set.add(letter);
      const answers = s.answers[q.id] === letter ? { ...s.answers, [q.id]: "" } : s.answers;
      return { ...s, answers, crossed: { ...s.crossed, [q.id]: [...set] } };
    });

  const body = (
    <article className="min-w-0">
      <div className="flex items-center gap-3 border-b-2 border-ink/80 bg-sunken/70 px-1 pb-0 sm:rounded-t-lg">
        <span className="grid h-9 min-w-9 place-items-center bg-ink px-2 text-[15px] font-bold text-paper tabular-nums">
          {session.current + 1}
        </span>
        <button
          type="button"
          onClick={() => update((s) => ({ ...s, flagged: flagged ? s.flagged.filter((id) => id !== q.id) : [...s.flagged, q.id] }))}
          aria-pressed={flagged}
          className={cn("flex h-9 items-center gap-1.5 rounded-md px-2 text-[13.5px] font-semibold transition-colors", flagged ? "text-bad-ink" : "text-ink-2 hover:text-ink")}
        >
          <BookmarkSimpleIcon size={18} weight={flagged ? "fill" : "regular"} className={flagged ? "text-bad" : undefined} />
          Mark for Review
        </button>
        {q.choices && (
          <button
            type="button"
            onClick={() => setCrossMode((v) => !v)}
            aria-pressed={crossMode}
            aria-label="Answer eliminator"
            title="Answer eliminator: cross out choices you've ruled out"
            className={cn("ml-auto grid size-9 place-items-center rounded-md transition-colors", crossMode ? "bg-ink text-paper" : "text-ink-2 hover:bg-line")}
          >
            <TextStrikethroughIcon size={19} weight="bold" />
          </button>
        )}
      </div>

      <div className="mt-6 text-ink" style={{ fontSize: size, lineHeight: 1.65 }}>
        <MathText text={q.prompt} />
      </div>

      {q.choices ? (
        <ul className="mt-6 space-y-3">
          {q.choices.map((choice, i) => {
            const letter = LETTERS[i];
            const selected = value === letter;
            const out = crossed.has(letter);
            return (
              <li key={letter} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => (out ? toggleCross(letter) : choose(letter))}
                  aria-pressed={selected}
                  className={cn(
                    "relative flex min-h-14 flex-1 items-center gap-3.5 rounded-xl border-2 px-3.5 py-2.5 text-left transition-[border-color,background-color,box-shadow]",
                    selected
                      ? "border-brand bg-brand-tint shadow-[0_0_0_3px_var(--color-brand-soft)]"
                      : "border-line-strong bg-surface hover:border-ink/40",
                    out && "opacity-55",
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
                  <span className="min-w-0 flex-1 text-ink" style={{ fontSize: size }}>
                    <MathText text={choice} />
                  </span>
                  {out && <span aria-hidden="true" className="pointer-events-none absolute inset-x-2 top-1/2 h-0.5 -translate-y-1/2 bg-ink/70" />}
                </button>
                {crossMode && (
                  <button
                    type="button"
                    onClick={() => toggleCross(letter)}
                    aria-label={out ? `Undo cross-out of ${letter}` : `Cross out ${letter}`}
                    className={cn(
                      "grid size-9 shrink-0 place-items-center rounded-full text-[13px] font-bold transition-colors",
                      out ? "text-ink underline underline-offset-2 hover:bg-sunken" : "text-ink-2 line-through ring-1 ring-line-strong hover:bg-sunken",
                    )}
                  >
                    {out ? "Undo" : letter}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <TypedAnswer value={value} onChange={choose} size={size} />
      )}
    </article>
  );

  return (
    <div className="flex h-dvh flex-col bg-paper">
      {header}
      <main className="min-h-0 flex-1 overflow-y-auto">
        {q.figure ? (
          <div className="grid min-h-full md:grid-cols-2">
            <div className="border-b border-line bg-surface/70 p-5 md:border-r md:border-b-0 md:p-8">
              <div className="md:sticky md:top-8">
                <SatFigureView figure={q.figure} className="mx-auto max-w-md" />
              </div>
            </div>
            <div className="px-4 py-6 sm:px-8 md:py-8">{body}</div>
          </div>
        ) : (
          <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 md:py-10">{body}</div>
        )}
      </main>

      <footer className="relative z-30 shrink-0 border-t-2 border-dashed border-line-strong bg-surface">
        <div className="relative z-10 flex h-16 items-center gap-3 px-3 sm:px-5">
          <p className="hidden min-w-0 flex-1 truncate text-sm text-ink-3 lg:block">
            {domainName[q.domain]} · {difficultyName[q.difficulty]}
          </p>
          <div className="flex flex-1 justify-start lg:justify-center">
            <button
              type="button"
              onClick={() => setNav((v) => !v)}
              aria-expanded={nav}
              className="flex h-10 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-semibold text-paper hover:bg-ink/85"
            >
              Question {session.current + 1} of {items.length}
              <CaretUpIcon size={14} weight="bold" className={cn("transition-transform", !nav && "rotate-180")} />
            </button>
          </div>
          <div className="flex flex-1 justify-end gap-2">
            <button type="button" onClick={() => step(-1)} disabled={session.current === 0} className={cn(pillButton.soft, "px-4")}>
              <ArrowLeftIcon size={16} weight="bold" />
              <span className="hidden sm:inline">Back</span>
            </button>
            <button type="button" onClick={() => step(1)} className={cn(pillButton.primary, "px-5")}>
              {session.current === items.length - 1 ? "Review" : "Next"}
              <ArrowRightIcon size={16} weight="bold" />
            </button>
          </div>
        </div>

        {nav && (
          <>
            <div className="fixed inset-0 z-0" onClick={() => setNav(false)} aria-hidden="true" />
            <div
              role="dialog"
              aria-label="Question navigator"
              className="absolute bottom-[calc(100%+0.75rem)] left-1/2 z-20 w-[min(36rem,calc(100vw-1.5rem))] -translate-x-1/2 animate-in rounded-[1.25rem] bg-surface p-5 shadow-pop ring-1 ring-line duration-150 fade-in-0 slide-in-from-bottom-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                <h2 className="font-semibold text-ink">{moduleLabel}: Math questions</h2>
                <Legend />
              </div>
              <QuestionGrid items={items} current={session.current} answered={answered} flagged={isFlagged} onPick={goTo} />
              <div className="mt-4 flex justify-center">
                <button type="button" onClick={toReview} className={cn(pillButton.soft, "h-10")}>Go to Review Page</button>
              </div>
            </div>
          </>
        )}
      </footer>
      {overlays}
    </div>
  );
}

/* ── Pieces ─────────────────────────────────────────────────────────────── */

function Tool({ label, on, onClick, children }: { label: string; on?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      title={label}
      className={cn(
        "flex h-11 flex-col items-center justify-center rounded-lg px-2 text-[11px] font-medium transition-colors sm:px-2.5",
        on ? "bg-ink text-paper" : "text-ink-2 hover:bg-sunken hover:text-ink",
      )}
    >
      {children}
      <span className="hidden sm:block">{label}</span>
    </button>
  );
}

function ProgressStrip({
  items,
  current,
  answered,
  flagged,
  onPick,
}: {
  items: SatQuestion[];
  current: number;
  answered: (q: SatQuestion) => boolean;
  flagged: (q: SatQuestion) => boolean;
  onPick: (i: number) => void;
}) {
  return (
    <div className="flex gap-1 px-3 pb-2 sm:px-5" aria-hidden="true">
      {items.map((x, i) => (
        <button
          key={x.id}
          type="button"
          tabIndex={-1}
          onClick={() => onPick(i)}
          title={`Question ${i + 1}`}
          className={cn(
            "h-1.5 flex-1 rounded-full transition-colors",
            i === current ? "bg-ink" : flagged(x) ? "bg-bad" : answered(x) ? "bg-brand" : "bg-line hover:bg-line-strong",
          )}
        />
      ))}
    </div>
  );
}

function Legend() {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-3">
      <li className="flex items-center gap-1.5"><MapPinIcon size={13} weight="fill" className="text-ink" />Current</li>
      <li className="flex items-center gap-1.5"><span className="size-3 rounded-[3px] border border-dashed border-ink-3" />Unanswered</li>
      <li className="flex items-center gap-1.5"><span className="size-3 rounded-[3px] bg-brand" />Answered</li>
      <li className="flex items-center gap-1.5"><BookmarkSimpleIcon size={13} weight="fill" className="text-bad" />For review</li>
    </ul>
  );
}

function QuestionGrid({
  items,
  current,
  answered,
  flagged,
  onPick,
}: {
  items: SatQuestion[];
  current?: number;
  answered: (q: SatQuestion) => boolean;
  flagged: (q: SatQuestion) => boolean;
  onPick: (i: number) => void;
}) {
  return (
    <ol className="mt-4 grid grid-cols-6 gap-2.5 sm:grid-cols-8">
      {items.map((x, i) => (
        <li key={x.id} className="relative">
          {i === current && (
            <MapPinIcon size={14} weight="fill" className="absolute -top-2.5 left-1/2 z-10 -translate-x-1/2 text-ink" aria-hidden="true" />
          )}
          <button
            type="button"
            onClick={() => onPick(i)}
            aria-label={`Question ${i + 1}${answered(x) ? ", answered" : ", unanswered"}${flagged(x) ? ", marked for review" : ""}`}
            className={cn(
              "relative grid h-11 w-full place-items-center rounded-lg text-[15px] font-semibold tabular-nums transition-[background-color,translate] hover:-translate-y-0.5",
              answered(x) ? "bg-brand text-on-brand" : "border-2 border-dashed border-ink-4 text-brand-ink hover:bg-sunken",
              i === current && "ring-2 ring-ink ring-offset-2 ring-offset-surface",
            )}
          >
            {i + 1}
            {flagged(x) && <BookmarkSimpleIcon size={13} weight="fill" className="absolute -top-1 -right-1 text-bad" aria-hidden="true" />}
          </button>
        </li>
      ))}
    </ol>
  );
}

function TypedAnswer({ value, onChange, size }: { value: string; onChange: (v: string) => void; size: number }) {
  const parsed = parseNumber(value);
  const preview = value.includes("/") ? value.replace(/^(-?)([^/]*)\/(.*)$/, (_, s, a, b) => `$${s}\\dfrac{${a || "\\square"}}{${b || "\\square"}}$`) : `$${value}$`;
  return (
    <div className="mt-6 grid gap-5 sm:grid-cols-[minmax(0,15rem)_1fr]">
      <div>
        <label htmlFor="sat-typed" className="text-sm font-semibold text-ink-2">Your answer</label>
        <input
          id="sat-typed"
          value={value}
          onChange={(e) => onChange(cleanTyped(e.target.value))}
          inputMode="decimal"
          autoComplete="off"
          aria-invalid={!!value && parsed === null}
          className="mt-2 h-14 w-full rounded-xl border-2 border-ink/70 bg-surface px-4 font-mono text-xl font-semibold text-ink outline-none focus:border-brand focus:shadow-[0_0_0_3px_var(--color-brand-soft)] aria-invalid:border-bad"
        />
        <p className="mt-3 text-sm text-ink-3">
          Answer preview:{" "}
          <span className="text-ink" style={{ fontSize: size }}>{value ? <MathText text={preview} /> : "—"}</span>
        </p>
      </div>
      <details className="group self-start rounded-xl bg-surface p-4 text-[13.5px] leading-relaxed text-ink-2 ring-1 ring-line">
        <summary className="cursor-pointer font-semibold text-ink marker:text-ink-3">How to enter your answer</summary>
        <ul className="mt-2 list-disc space-y-1 pl-4">
          <li>Up to 5 characters for a positive answer, 6 for a negative one.</li>
          <li>Fractions are fine: type <code>3/4</code>. Mixed numbers like 3½ must be entered as <code>7/2</code> or <code>3.5</code>.</li>
          <li>For a long decimal, fill the box: <code>.6666</code> or <code>.6667</code>, not <code>.67</code>.</li>
          <li>No symbols such as %, commas or $.</li>
        </ul>
      </details>
    </div>
  );
}

function Intro({ test, title, hubHref, onBegin }: { test: SatTest; title: string; hubHref: string; onBegin: () => void }) {
  const n = test.module1.length;
  return (
    <div className="min-h-dvh bg-paper">
      <div className="mx-auto flex max-w-3xl flex-col px-5 py-8 sm:py-14">
        <Link href={hubHref} className="inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-ink-2 hover:bg-sunken">
          <ArrowLeftIcon size={15} weight="bold" /> Back
        </Link>
        <div className="mt-6 animate-rise motion-reduce:animate-none">
          <p className="text-sm font-semibold text-brand">Adaptive SAT Math practice</p>
          <h1 className="mt-1.5 text-[clamp(1.9rem,1.4rem+1.8vw,2.7rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-ink">{title}</h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-2">
            Two modules of {n} questions, {test.minutes} minutes each. How you do in Module 1 decides whether Module 2 is
            harder or easier, the same way the digital SAT adapts.
          </p>
        </div>

        <ol className="mt-8 grid gap-3 sm:grid-cols-3">
          {[
            { k: "1", t: "Module 1", d: `${n} questions of mixed difficulty` },
            { k: "→", t: "Routing", d: `${test.threshold} or more correct leads to the harder Module 2` },
            { k: "2", t: "Module 2", d: "Harder or easier, then your estimated score" },
          ].map((s, i) => (
            <li key={s.t} style={{ animationDelay: `${80 + i * 70}ms` }} className="animate-rise rounded-2xl bg-surface p-4 shadow-card ring-1 ring-line motion-reduce:animate-none">
              <span className="grid size-8 place-items-center rounded-lg bg-ink text-sm font-bold text-paper">{s.k}</span>
              <p className="mt-3 font-semibold text-ink">{s.t}</p>
              <p className="mt-0.5 text-sm text-ink-3">{s.d}</p>
            </li>
          ))}
        </ol>

        <div className="mt-6 rounded-2xl bg-surface p-5 ring-1 ring-line">
          <h2 className="font-semibold text-ink">Tools during the test</h2>
          <ul className="mt-3 grid gap-x-6 gap-y-2.5 text-sm text-ink-2 sm:grid-cols-2">
            <li className="flex gap-2.5"><CalculatorIcon size={18} className="shrink-0 text-brand" />Calculator, allowed on every question</li>
            <li className="flex gap-2.5"><FunctionIcon size={18} className="shrink-0 text-brand" />Reference sheet with common formulas</li>
            <li className="flex gap-2.5"><BookmarkSimpleIcon size={18} className="shrink-0 text-brand" />Mark questions to come back to</li>
            <li className="flex gap-2.5"><TextStrikethroughIcon size={18} className="shrink-0 text-brand" />Cross out choices you have ruled out</li>
            <li className="flex gap-2.5"><ClockIcon size={18} className="shrink-0 text-brand" />A timer you can hide</li>
            <li className="flex gap-2.5"><span className="w-[18px] shrink-0 text-center font-mono text-xs leading-5 font-bold text-brand">A–D</span>Keys A–D choose, arrows move</li>
          </ul>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button type="button" autoFocus onClick={onBegin} className={cn(pillButton.primary, "h-12 px-7 text-base")}>
            Begin <ArrowRightIcon size={17} weight="bold" />
          </button>
          <p className="text-sm text-ink-3">The clock starts as soon as you begin.</p>
        </div>
      </div>
    </div>
  );
}

function Scoring() {
  return (
    <div className="flex flex-col items-center gap-4 text-ink-2">
      <span className="size-10 animate-spin rounded-full border-4 border-brand-soft border-t-brand motion-reduce:animate-none" />
      <p className="text-sm font-medium">Scoring your test…</p>
    </div>
  );
}
