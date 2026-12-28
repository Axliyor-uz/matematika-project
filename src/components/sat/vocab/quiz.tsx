"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { QuizQuestion } from "@/content/sat/vocab/reading";
import { forgotten } from "@/content/sat/vocab/progress";
import { dayKey } from "@/content/sat/vocab/review";
import { answerQuiz, openPicks, rightCount } from "@/content/sat/vocab/steps";
import { Options, Question } from "./exercise";
import { Buttons, Frame, WhileShown, wide, type FrameProps } from "./frame";
import { useKeys } from "./hooks";
import type { SetLink } from "./set-page";
import { useSpeaker, type Speaker } from "./speaker";
import { vocabSets, vocabulary } from "./store";
import { fill, type VocabLabels } from "./text";

interface QuizProps {
  L: VocabLabels;
  id: string;
  name: string;
  questions: readonly QuizQuestion[];
  setHref: string;
  /** The set after this one. */
  next: SetLink | null;
}

/** The quiz of a set: ten sentences with a gap, like "Words in Context" on the SAT. */
export function VocabQuiz(props: QuizProps) {
  return (
    <WhileShown>
      <Quiz {...props} />
    </WhileShown>
  );
}

/** "I don't know". */
const NONE = -1;

function Quiz({ L, id, name, questions, setHref, next }: QuizProps) {
  const Q = L.quiz;
  const total = questions.length;
  const answers = questions.map((question) => question.answer);
  const speaker = useSpeaker();
  // Every answer is saved, so a quiz that was left goes on with the next question.
  const [picks, setPicks] = useState(() => openPicks(vocabSets.get(), id, total));
  const [run, setRun] = useState(() => ({ retry: false, queue: questions.map((_, i) => i).slice(picks.length), shown: 0 }));
  const { retry, queue, shown } = run;

  const frame = { title: `${name}: ${Q.step}`, back: { href: setHref, label: L.read.back } };
  const at = queue[0];
  if (at === undefined) {
    const wrong = questions.filter((_, i) => picks[i] !== answers[i]);
    return (
      <Result
        L={L}
        frame={{ ...frame, step: Q.step, progress: name }}
        right={rightCount(picks, answers)}
        total={total}
        wrong={wrong}
        fixed={retry}
        setHref={setHref}
        next={next}
        onRetry={() => setRun({ retry: true, queue: questions.flatMap((_, i) => (picks[i] === answers[i] ? [] : [i])), shown: shown + 1 })}
      />
    );
  }

  const question = questions[at];
  return (
    <GapQuestion
      key={shown}
      L={L}
      question={question}
      speaker={speaker}
      frame={{
        ...frame,
        step: retry ? Q.again : Q.step,
        progress: retry ? fill(L.run.left, { n: queue.length }) : `${at + 1} / ${total}`,
        fraction: retry ? undefined : at / total,
      }}
      onAnswer={(pick) => {
        // The result is the first try. After it, the wrong ones are only practice.
        if (retry) return;
        setPicks((list) => [...list, pick]);
        vocabSets.set((state) => answerQuiz(state, id, pick, answers));
        if (pick !== question.answer) vocabulary.set((sat) => forgotten(sat, question.options[question.answer].gloss.key, dayKey()));
      }}
      onNext={(right) =>
        setRun(({ queue: [first, ...rest] }) => ({ retry, queue: retry && !right ? [...rest, first] : rest, shown: shown + 1 }))
      }
    />
  );
}

/** One sentence and four words. After the answer the right word shows its meaning, and the wrong one that was chosen too. */
function GapQuestion({
  L,
  question,
  speaker,
  frame,
  onAnswer,
  onNext,
}: {
  L: VocabLabels;
  question: QuizQuestion;
  speaker: Speaker;
  frame: FrameProps;
  onAnswer: (pick: number) => void;
  onNext: (right: boolean) => void;
}) {
  const Q = L.quiz;
  const [picked, setPicked] = useState<number | null>(null);
  const { before, after, options, answer } = question;
  const word = options[answer].text;
  const right = picked === answer;

  function pick(option: number) {
    if (picked !== null) return;
    setPicked(option);
    onAnswer(option);
    speaker.play?.(word);
  }
  const next = () => onNext(right);
  useKeys(
    picked === null
      ? Object.fromEntries(options.flatMap((_, i) => [String(i + 1), "abcd"[i]].map((key) => [key, () => pick(i)])))
      : { Enter: next },
  );

  const { play, speaking } = speaker;
  const listen = play ? { label: L.run.listen, speaking, onPress: () => play(before + word + after) } : undefined;

  return (
    <Frame
      {...frame}
      footer={
        picked === null ? (
          <button type="button" onClick={() => pick(NONE)} className={wide.quiet}>{L.run.unknown}</button>
        ) : (
          <>
            {/* The colours and the signs show it. */}
            <p role="status" className="sr-only">{right ? L.run.right : fill(Q.answer, { word })}</p>
            <Buttons listen={listen} main={{ label: L.run.next, onPress: next }} />
          </>
        )
      }
    >
      <div className="animate-in duration-200 fade-in-0 motion-reduce:animate-none">
        <Question lang="en" long={before.length + after.length > 90}>
          {before}
          {picked === null ? (
            <span className="mx-1 inline-block w-24 border-b-[3px] border-brand align-baseline">
              <span className="sr-only">{L.run.missing}</span>
            </span>
          ) : (
            <b className={right ? "text-good-ink" : "text-brand"}>{word}</b>
          )}
          {after}
        </Question>
        <Options
          options={options.map(({ text, gloss }, i) => ({
            key: String(i),
            word: text,
            note: (i === answer || i === picked) && (
              <>
                {gloss.uzbek && <span lang="uz-Latn" className="font-medium">{gloss.uzbek}. </span>}
                {/* "permeation" is not in the list, but "permeate" is. */}
                {gloss.word !== text.toLowerCase() && <b className="font-semibold">{gloss.word}: </b>}
                {gloss.meaning}
              </>
            ),
          }))}
          answer={String(answer)}
          result={picked === null ? null : { picked: String(picked) }}
          onPick={(option) => pick(Number(option.key))}
        />
      </div>
    </Frame>
  );
}

function Result({
  L,
  frame,
  right,
  total,
  wrong,
  fixed,
  setHref,
  next,
  onRetry,
}: {
  L: VocabLabels;
  frame: FrameProps;
  right: number;
  total: number;
  wrong: readonly QuizQuestion[];
  /** The wrong ones were practised until they were right. */
  fixed: boolean;
  setHref: string;
  next: SetLink | null;
  onRetry: () => void;
}) {
  const Q = L.quiz;
  const router = useRouter();
  const canRetry = wrong.length > 0 && !fixed;
  const goOn = next?.href ?? setHref;
  useKeys({ Enter: canRetry ? onRetry : () => router.push(goOn) });

  return (
    <Frame
      {...frame}
      footer={
        <div className="grid gap-2">
          {canRetry ? (
            <button type="button" className={wide.main} onClick={onRetry}>{fill(Q.retry, { n: wrong.length })}</button>
          ) : (
            <Link href={goOn} className={wide.main}>{next ? fill(Q.next, { name: next.name }) : L.read.back}</Link>
          )}
          {(canRetry || next) && <Link href={setHref} className={wide.quiet}>{L.read.back}</Link>}
        </div>
      }
    >
      <div className="animate-rise text-center motion-reduce:animate-none">
        <p className="text-6xl font-semibold tracking-[-0.04em] text-ink tabular-nums">{fill(Q.score, { right, total })}</p>
        {fixed && <h2 className="mt-3 text-xl font-semibold tracking-tight text-ink">{Q.fixed}</h2>}
        {wrong.length > 0 && (
          <div className="mx-auto mt-6 max-w-lg text-left">
            <h3 className="mb-2 px-1 text-[13px] font-semibold text-ink-3">{Q.mistakes}</h3>
            <ul className="grid gap-1.5">
              {wrong.map(({ options, answer, before }) => (
                <li key={before} className="rounded-xl bg-surface px-4 py-2.5 ring-1 ring-line">
                  <p lang="en" className="text-[17px] font-semibold text-ink">{options[answer].text}</p>
                  {options[answer].gloss.uzbek && <p lang="uz-Latn" className="text-sm font-medium text-ink-2">{options[answer].gloss.uzbek}</p>}
                  <p lang="en" className="text-sm leading-relaxed text-pretty text-ink-2">{options[answer].gloss.meaning}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Frame>
  );
}
