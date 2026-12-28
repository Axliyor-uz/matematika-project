"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { answered, checked, comeBack, met, noteCheck, stepOf, type GroupStep, type SatGroup } from "@/content/sat/vocab/group";
import { loadEntries, loadWordList, SAT_INDEX } from "@/content/sat/vocab/load";
import { pickOptions } from "@/content/sat/vocab/options";
import { REVIEW_LIMIT, todayOf } from "@/content/sat/vocab/plan";
import {
  answerReview,
  closeGroup,
  dueKeys,
  finishGroup,
  nextKind,
  saveGroup,
  startedToday,
  type SatKind,
  type SatState,
} from "@/content/sat/vocab/progress";
import { dayKey } from "@/content/sat/vocab/review";
import { label, wordKey, type ReadyEntry, type SatListWord } from "@/content/sat/vocab/words";
import { useStore } from "@/lib/local-store";
import { startNext } from "./actions";
import { Exercise, useAutoPlay, type ExerciseKind } from "./exercise";
import { Buttons, Frame, WhileShown, wide, withStep, type SessionFrame } from "./frame";
import { useKeys } from "./hooks";
import { useSpeaker, type Speaker } from "./speaker";
import { vocabulary } from "./store";
import { fill, type VocabLabels } from "./text";
import { WordCard } from "./word-card";

/** What every screen of the session needs. */
interface Common {
  L: VocabLabels;
  hubHref: string;
}

const baseFrame = ({ L, hubHref }: Common) => ({ title: L.title, back: { href: hubHref, label: L.run.back } });

/** The whole daily flow: the reviews that are due, then the group that is open. It is saved after every answer. */
export function VocabSession(props: Common) {
  return (
    <WhileShown>
      <Session {...props} />
    </WhileShown>
  );
}

/** One review: a word that is due, and the way to ask it. A word that was wrong comes back as a "retry". */
interface ReviewTask {
  key: string;
  kind: SatKind;
  retry: boolean;
}

const dueTasks = (sat: SatState): ReviewTask[] =>
  dueKeys(sat, dayKey()).map((key) => ({ key, kind: nextKind(sat.words[key].last), retry: false }));

/**
 * The entries and the list of words for some keys. Only keys that are not loaded yet are loaded, so the
 * screen does not flash between two questions.
 */
function useWords(wanted: string) {
  const [loaded, setLoaded] = useState<{ covered: Set<string>; entries: Map<string, ReadyEntry>; pool: SatListWord[] } | null>(null);
  const [problem, setProblem] = useState(false);
  const missing = (wanted === "" ? [] : wanted.split("|")).filter((key) => !loaded?.covered.has(key)).join("|");
  useEffect(() => {
    if (loaded && missing === "") return;
    const keys = missing === "" ? [] : missing.split("|");
    let current = true;
    Promise.all([loadEntries(keys), loadWordList()]).then(
      ([entries, pool]) =>
        current &&
        setLoaded((before) => ({
          covered: new Set([...(before?.covered ?? []), ...keys]),
          entries: new Map([...(before?.entries ?? []), ...entries]),
          pool,
        })),
      () => current && setProblem(true),
    );
    return () => {
      current = false;
    };
  }, [missing, loaded]);
  return { problem, data: loaded && missing === "" ? loaded : null };
}

function Session(common: Common) {
  const { L } = common;
  const sat = useStore(vocabulary);
  const speaker = useSpeaker();
  const [queue, setQueue] = useState<ReviewTask[]>(() => dueTasks(vocabulary.get()));
  /** Questions that were shown, also the ones that came back: every one is a new screen. */
  const [shown, setShown] = useState(0);
  /** Words that were reviewed. A word that comes back again counts one time. */
  const [reviewed, setReviewed] = useState(0);

  const wanted = useMemo(
    () => [...new Set([...queue.map((task) => task.key), ...(sat.open?.keys ?? [])])].sort().join("|"),
    [queue, sat.open],
  );
  const { data, problem } = useWords(wanted);

  if (problem || !data) {
    return (
      <Message
        {...common}
        text={problem ? L.failed : L.loading}
        busy={!problem}
        footer={
          problem && (
            <button type="button" className={wide.main} onClick={() => window.location.reload()}>
              {L.retry}
            </button>
          )
        }
      />
    );
  }
  const { entries, pool } = data;

  // A word without data cannot be asked. It stays where it is.
  const asked = queue.filter((one) => entries.has(one.key));
  const task = asked[0];
  if (task) {
    return (
      <ReviewStep
        key={shown}
        {...common}
        task={task}
        entry={entries.get(task.key)!}
        pool={pool}
        speaker={speaker}
        left={asked.length}
        onNext={(right, kind) => {
          setShown((count) => count + 1);
          if (!task.retry) setReviewed((count) => count + 1);
          setQueue((list) => {
            const rest = list.filter((one) => one !== task);
            // A wrong word comes back after 2 to 4 others, and it is asked in another way.
            return right ? rest : comeBack(rest, { key: task.key, kind: nextKind(kind), retry: true }, Math.random, () => true);
          });
        }}
      />
    );
  }
  if (sat.open) return <GroupView key={sat.open.keys.join("|")} {...common} group={sat.open} entries={entries} pool={pool} speaker={speaker} />;
  return <Idle {...common} reviewed={reviewed} sat={sat} />;
}

/** A screen with one line in the middle. */
function Message({ text, busy, footer, ...common }: Common & { text: string; busy?: boolean; footer: ReactNode }) {
  return (
    <Frame {...baseFrame(common)} step={common.L.title} progress={null} footer={footer}>
      <p aria-busy={busy} className="text-center text-ink-2">{text}</p>
    </Frame>
  );
}

const ASKED_AS: Record<SatKind, ExerciseKind> = { meaning: "choose", gap: "gap", uzbek: "uzbek", sound: "sound" };
const KIND_OF: Record<ExerciseKind, SatKind> = { choose: "meaning", gap: "gap", uzbek: "uzbek", sound: "sound", define: "meaning" };

/** The options of a question "Which word means …?". null when there are too few words of the same kind. */
function optionsFor(entry: ReadyEntry, pool: readonly SatListWord[]): SatListWord[] | null {
  const row = pool.find((word) => word.key === wordKey(entry.word));
  return row ? pickOptions(row, pool, Math.random) : null;
}

function ReviewStep({
  task,
  entry,
  pool,
  speaker,
  left,
  onNext,
  ...common
}: Common & {
  task: ReviewTask;
  entry: ReadyEntry;
  pool: readonly SatListWord[];
  speaker: Speaker;
  left: number;
  onNext: (right: boolean, kind: SatKind) => void;
}) {
  const { L } = common;
  const [options] = useState(() => (task.kind === "meaning" ? optionsFor(entry, pool) : null));
  // The voices of a browser can come late. The question must not change under the learner's hands.
  const [silent] = useState(speaker.play === null);
  // Without options or without a voice, the word is asked in another way.
  let kind = ASKED_AS[task.kind];
  if (kind === "choose" && !options) kind = "uzbek";
  if (kind === "sound" && silent) kind = "gap";
  const asked = KIND_OF[kind];
  return (
    <Exercise
      kind={kind}
      entry={entry}
      options={options}
      speaker={speaker}
      L={L}
      frame={{ ...baseFrame(common), stage: task.retry ? L.run.stage.again : L.run.stage.review, progress: fill(L.run.left, { n: left }) }}
      onAnswer={(right) => {
        // Only the first answer counts. A word that comes back is practice.
        if (!task.retry) vocabulary.set((sat) => answerReview(sat, task.key, { right, kind: asked, today: dayKey() }));
      }}
      onNext={(right) => onNext(right, asked)}
    />
  );
}

/**
 * A new group: check, meet, and the three steps of the drill. The group is saved after every answer. The
 * screen waits for "Next", and only then it looks at the saved group again, so the learner can read the result.
 */
function GroupView({
  group,
  entries,
  pool,
  speaker,
  ...common
}: Common & {
  group: SatGroup;
  entries: ReadonlyMap<string, ReadyEntry>;
  pool: readonly SatListWord[];
  speaker: Speaker;
}) {
  const { L, hubHref } = common;
  const router = useRouter();
  const [{ step, n }, setScreen] = useState<{ step: GroupStep | null; n: number }>(() => ({ step: stepOf(group), n: 0 }));
  // After "Yes" in the check, the learner has to prove it.
  const [typing, setTyping] = useState(false);

  const latest = () => vocabulary.get().open ?? group;
  const show = (next: SatGroup) => {
    setTyping(false);
    setScreen(({ n: before }) => ({ step: stepOf(next), n: before + 1 }));
  };
  const commit = (next: SatGroup) =>
    vocabulary.set((sat) => (next.phase === "done" ? finishGroup(sat, next, dayKey()) : saveGroup(sat, next)));

  if (step === null) return <GroupDone {...common} group={latest()} entries={entries} />;

  const entry = entries.get(step.key);
  if (!entry) {
    return (
      <Message
        {...common}
        text={L.run.broken}
        footer={
          <button
            type="button"
            className={wide.main}
            onClick={() => {
              vocabulary.set((sat) => ({ ...sat, open: null }));
              router.push(hubHref);
            }}
          >
            {L.run.close}
          </button>
        }
      />
    );
  }

  const frame: SessionFrame = {
    ...baseFrame(common),
    progress: step.progress,
    fraction: step.fraction,
  };
  const shared = { entry, speaker, frame, L };

  if (step.phase === "check" && !typing) {
    return (
      <KnowCard
        key={n}
        {...shared}
        onYes={() => setTyping(true)}
        onNo={() => {
          const next = checked(noteCheck(latest(), step.key, false), false);
          commit(next);
          show(next);
        }}
      />
    );
  }
  if (step.phase === "check") {
    return (
      <Exercise
        key={n}
        {...shared}
        kind="define"
        options={null}
        // Right: the word is known, and it is skipped. Wrong: it is taught, like the others.
        onAnswer={(right) => commit(checked(noteCheck(latest(), step.key, !right), right))}
        onNext={() => show(latest())}
      />
    );
  }
  if (step.phase === "meet") {
    return (
      <MeetCard
        key={n}
        {...shared}
        last={step.last}
        onNext={() => {
          const next = met(latest(), Math.random);
          commit(next);
          show(next);
        }}
      />
    );
  }
  return (
    <DrillStep
      key={n}
      {...shared}
      step={step}
      pool={pool}
      onAnswer={(right) => commit(answered(latest(), right, Math.random))}
      onNext={() => show(latest())}
    />
  );
}

/** What the screens of one word share. */
interface WordScreen {
  entry: ReadyEntry;
  speaker: Speaker;
  frame: SessionFrame;
  L: VocabLabels;
}

function DrillStep({
  step,
  pool,
  ...shared
}: WordScreen & { step: GroupStep; pool: readonly SatListWord[]; onAnswer: (right: boolean) => void; onNext: () => void }) {
  const [options] = useState(() => (step.kind === "choose" ? optionsFor(shared.entry, pool) : null));
  // Too few words of the same kind: the word is asked as a gap instead.
  const kind: ExerciseKind = step.kind === "recall" ? "uzbek" : options ? "choose" : "gap";
  return <Exercise {...shared} kind={kind} options={options} />;
}

const listenTo = ({ play, speaking }: Speaker, text: string, L: VocabLabels) =>
  play ? { label: L.run.listen, speaking, onPress: () => play(text) } : undefined;

const spokenWord = (entry: ReadyEntry) => label(entry.word).replace(/[()]/g, "");

/** "Do you know it?" The word alone. */
function KnowCard({ entry, speaker, frame, L, onYes, onNo }: WordScreen & { onYes: () => void; onNo: () => void }) {
  useKeys({ y: onYes, n: onNo });
  return (
    <Frame
      {...withStep(frame, L.run.step.know)}
      footer={
        <Buttons
          listen={listenTo(speaker, spokenWord(entry), L)}
          actions={[{ label: L.run.no, onPress: onNo }]}
          main={{ label: L.run.yes, onPress: onYes }}
        />
      }
    >
      <div className="animate-in text-center duration-200 fade-in-0 motion-reduce:animate-none">
        <p lang="en" className="text-[clamp(2.4rem,1.8rem+3vw,3.75rem)] leading-tight font-semibold tracking-[-0.03em] break-words text-ink">
          {label(entry.word)}
        </p>
      </div>
    </Frame>
  );
}

/** The card of a new word. The word is read once when the card opens. */
function MeetCard({ entry, speaker, frame, L, last, onNext }: WordScreen & { last: boolean; onNext: () => void }) {
  useKeys({ Enter: onNext });
  useAutoPlay(spokenWord(entry), true, speaker);
  return (
    <Frame
      {...withStep(frame, L.run.step.meet)}
      footer={<Buttons listen={listenTo(speaker, spokenWord(entry), L)} main={{ label: last ? L.run.practise : L.run.next, onPress: onNext }} />}
    >
      <WordCard entry={entry} L={L} speaker={speaker} className="animate-in duration-200 fade-in-0 motion-reduce:animate-none" />
    </Frame>
  );
}

/** A group is finished: its words are in review. */
function GroupDone({ group, entries, ...common }: Common & { group: SatGroup; entries: ReadonlyMap<string, ReadyEntry> }) {
  const { L, hubHref } = common;
  const router = useRouter();
  const sat = useStore(vocabulary);
  const plan = todayOf(closeGroup(sat), SAT_INDEX, dayKey());
  const more = Math.min(plan.newWords, 5);
  const learned = group.learn.flatMap((key) => entries.get(key) ?? []);
  const leave = () => {
    vocabulary.set(closeGroup);
    router.push(hubHref);
  };
  useKeys({ Enter: more > 0 ? startNext : leave });
  return (
    <Frame
      {...baseFrame(common)}
      step={L.run.step.done}
      progress={null}
      footer={
        more > 0 ? (
          <div className="grid gap-2">
            <button type="button" className={wide.main} onClick={startNext}>{fill(L.run.more, { n: more })}</button>
            <button type="button" className={wide.quiet} onClick={leave}>{L.run.stop}</button>
          </div>
        ) : (
          <button type="button" className={wide.main} onClick={leave}>{L.run.finish}</button>
        )
      }
    >
      <div className="animate-rise text-center motion-reduce:animate-none">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">
          {learned.length > 0 ? fill(L.run.learned, { n: learned.length }) : L.run.step.done}
        </h2>
        <ul className="mx-auto mt-6 grid max-w-md gap-1.5 text-left">
          {learned.map((entry) => (
            <li key={entry.id} className="flex items-baseline justify-between gap-4 rounded-xl bg-surface px-4 py-2.5 ring-1 ring-line">
              <span lang="en" className="text-[17px] font-semibold text-ink">{label(entry.word)}</span>
              <span lang="uz-Latn" className="text-right text-sm text-ink-2">{entry.uzbek}</span>
            </li>
          ))}
        </ul>
        {plan.paused && <p className="mt-5 text-sm text-ink-3">{fill(L.today.paused, { limit: REVIEW_LIMIT })}</p>}
      </div>
    </Frame>
  );
}

/** No review and no open group: what is next. */
function Idle({ reviewed, sat, ...common }: Common & { reviewed: number; sat: SatState }) {
  const { L, hubHref } = common;
  const router = useRouter();
  const today = dayKey();
  const plan = todayOf(sat, SAT_INDEX, today);
  const more = Math.min(plan.newWords, 5);
  const leave = () => router.push(hubHref);
  useKeys({ Enter: more > 0 ? startNext : leave });

  // Why there are no new words now. After the words of the day there is nothing to explain.
  let text = "";
  if (plan.paused) text = fill(L.today.paused, { limit: REVIEW_LIMIT });
  else if (more === 0 && startedToday(sat, today) < sat.perDay) text = L.run.noneLeft;

  return (
    <Frame
      {...baseFrame(common)}
      step={L.title}
      progress={null}
      footer={
        <div className="grid gap-2">
          {more > 0 && <button type="button" className={wide.main} onClick={startNext}>{fill(L.run.more, { n: more })}</button>}
          <button type="button" className={more > 0 ? wide.quiet : wide.main} onClick={leave}>{more > 0 ? L.run.stop : L.run.finish}</button>
        </div>
      }
    >
      <div className="animate-rise text-center motion-reduce:animate-none">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">
          {reviewed > 0 ? fill(L.run.reviewed, { n: reviewed }) : more > 0 ? L.run.ready : L.run.nothing}
        </h2>
        {text && <p className="mx-auto mt-2 max-w-sm text-[15px] text-pretty text-ink-2">{text}</p>}
      </div>
    </Frame>
  );
}
