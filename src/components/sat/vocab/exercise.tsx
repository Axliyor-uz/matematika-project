"use client";

import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { CheckIcon, SpeakerHighIcon, XIcon } from "@phosphor-icons/react";
import { gapOf, hintText, isRightForm, isRightWord, reasonFor, typedAnswer, type Reason } from "@/content/sat/vocab/check";
import { label, wordKey, type ReadyEntry, type SatListWord } from "@/content/sat/vocab/words";
import { cn } from "@/lib/cn";
import { Buttons, Frame, wide, withStep, type SessionFrame } from "./frame";
import { useKeys } from "./hooks";
import type { Speaker } from "./speaker";
import { fill, type VocabLabels } from "./text";
import { Pronunciation } from "./word-card";

/**
 * choose  The meaning is shown: pick the word from 4.
 * gap     The example without the word: type the form.
 * uzbek   Only the Uzbek: type the English word.
 * sound   Only the sound: type the word.
 * define  The meaning is shown: type the word. It is the second part of the check.
 */
export type ExerciseKind = "choose" | "gap" | "uzbek" | "sound" | "define";

interface Result {
  right: boolean;
  /** The option that was chosen. */
  picked: string | null;
  reason: Reason | null;
}

/** Plays a text one time, as soon as the browser has a voice. */
export function useAutoPlay(text: string, enabled: boolean, speaker: Speaker) {
  const done = useRef(false);
  const play = useEffectEvent(() => speaker.play?.(text));
  const ready = speaker.play !== null;
  useEffect(() => {
    if (!enabled || !ready || done.current) return;
    done.current = true;
    play();
  }, [enabled, ready]);
}

/**
 * One question. It is used for the drill of new words, for reviews and for the check. The parent gives it a new
 * `key` for every question. The answer is reported at once (`onAnswer`), and the screen waits for the learner to
 * read the result before `onNext`.
 */
export function Exercise({
  kind,
  entry,
  options,
  speaker,
  frame,
  L,
  onAnswer,
  onNext,
}: {
  kind: ExerciseKind;
  entry: ReadyEntry;
  /** For "choose": the answer and three wrong words. */
  options: readonly SatListWord[] | null;
  speaker: Speaker;
  frame: SessionFrame;
  L: VocabLabels;
  /** The answer is checked. `right` is false after a mistake, and also after a hint. */
  onAnswer: (right: boolean) => void;
  /** The learner goes on. */
  onNext: (right: boolean) => void;
}) {
  const R = L.run;
  const [typed, setTyped] = useState("");
  const [hint, setHint] = useState<0 | 1 | 2>(0);
  const [result, setResult] = useState<Result | null>(null);
  const isChoice = kind === "choose";
  const key = wordKey(entry.word);
  const spoken = typedAnswer(entry);
  /** What goes into the text field. In the gap it is the form of the sentence. */
  const wanted = kind === "gap" ? entry.form : spoken;
  const gap = kind === "gap" ? gapOf(entry) : null;

  useAutoPlay(spoken, kind === "sound", speaker);

  function finish(right: boolean, reason: Reason | null, picked: string | null = null) {
    if (result) return;
    setResult({ right, picked, reason });
    onAnswer(right);
    // The word is read after the answer. In "sound" the learner heard it before.
    if (kind !== "sound") speaker.play?.(spoken);
  }

  function check() {
    if (result || typed.trim() === "") return;
    const ok = kind === "gap" ? isRightForm(typed, entry) : isRightWord(typed, entry);
    if (ok) finish(hint === 0, hint === 0 ? null : { kind: "hinted" });
    else finish(false, reasonFor(entry, kind === "gap" ? "gap" : "type", { typed }));
  }

  const showAnswer = () => finish(false, reasonFor(entry, "type", { typed: null, helped: true }));

  function pick(option: SatListWord) {
    const right = option.key === key;
    finish(right, right ? null : reasonFor(entry, "choose", { typed: null, chosen: option }), option.key);
  }

  const next = () => result && onNext(result.right);
  const numbers = isChoice && !result ? Object.fromEntries((options ?? []).map((option, i) => [String(i + 1), () => pick(option)])) : {};
  useKeys({ Enter: result ? next : undefined, ...numbers });

  const { play } = speaker;
  const listen = play ? { label: R.listen, speaking: speaker.speaking, onPress: () => play(spoken) } : undefined;

  let footer: ReactNode;
  if (result) {
    footer = (
      <>
        {!isChoice && <Field name={R.answer} value={typed} result={result} onChange={setTyped} onEnter={next} />}
        <Buttons listen={listen} main={{ label: R.next, onPress: next }} />
      </>
    );
  } else if (isChoice) {
    footer = (
      <button type="button" onClick={showAnswer} className={wide.quiet}>
        {R.unknown}
      </button>
    );
  } else {
    footer = (
      <>
        <Field name={R.answer} value={typed} result={null} onChange={setTyped} onEnter={check} />
        <Buttons
          listen={kind === "sound" ? listen : undefined}
          actions={
            kind === "define"
              ? [{ label: R.unknown, onPress: showAnswer }]
              : [
                  { label: R.hint, disabled: hint === 2, onPress: () => setHint((level) => (level === 0 ? 1 : 2)) },
                  { label: R.show, onPress: showAnswer },
                ]
          }
          main={{ label: R.check, disabled: typed.trim() === "", onPress: check }}
        />
      </>
    );
  }

  return (
    <Frame {...withStep(frame, R.step[kind])} footer={footer}>
      <div className="animate-in duration-200 fade-in-0 motion-reduce:animate-none">
        {(kind === "choose" || kind === "define") && <Question lang="en">{entry.meaning}</Question>}
        {kind === "uzbek" && <Question lang="uz-Latn">{entry.uzbek}</Question>}
        {gap && (
          <Question lang="en">
            {gap.before}
            {result ? (
              <b className={result.right ? "text-good-ink" : "text-brand"}>{gap.form}</b>
            ) : (
              <span className="mx-1 inline-block w-24 border-b-[3px] border-brand align-baseline">
                <span className="sr-only">{R.missing}</span>
              </span>
            )}
            {gap.after}
          </Question>
        )}
        {kind === "sound" && (
          <button
            type="button"
            aria-label={R.listen}
            disabled={!play}
            onClick={() => play?.(spoken)}
            className={cn(
              "mx-auto mt-5 grid size-24 place-items-center rounded-full text-brand ring-1 ring-line-strong transition-colors disabled:opacity-45",
              speaker.speaking ? "bg-brand-soft" : "bg-surface hover:bg-brand-tint",
            )}
          >
            <SpeakerHighIcon size={40} weight={speaker.speaking ? "fill" : "duotone"} />
          </button>
        )}
        {isChoice && <Options options={options ?? []} answer={key} result={result} onPick={pick} />}

        {hint > 0 && !result && (
          <p aria-live="polite" className="mt-4 text-lg font-semibold text-gold-ink">
            {fill(R.hintText, { hint: hintText(wanted, hint === 2 ? 2 : 1) })}
          </p>
        )}
        {result && <Feedback result={result} entry={entry} L={L} />}
      </div>
    </Frame>
  );
}

export function Question({ lang, long = false, children }: { lang: string; /** A long sentence: smaller, so the options fit on a phone. */ long?: boolean; children: ReactNode }) {
  return (
    <p
      lang={lang}
      className={cn(
        "mt-2 leading-snug font-semibold tracking-[-0.015em] text-pretty text-ink",
        long ? "text-[clamp(1.15rem,1.05rem+0.5vw,1.45rem)]" : "text-[clamp(1.35rem,1.15rem+1vw,1.85rem)]",
      )}
    >
      {children}
    </p>
  );
}

/** The options of a question, with the keys 1 to 4. A `note` is shown under its option after the answer. */
export function Options<T extends { key: string; word: string; note?: ReactNode }>({
  options,
  answer,
  result,
  onPick,
}: {
  options: readonly T[];
  answer: string;
  /** null until the question is answered. */
  result: Pick<Result, "picked"> | null;
  onPick: (option: T) => void;
}) {
  return (
    <ul className="mt-6 grid gap-2.5">
      {options.map((option, i) => {
        const isAnswer = result !== null && option.key === answer;
        const isMistake = result !== null && option.key === result.picked && !isAnswer;
        return (
          <li key={option.key}>
            <button
              type="button"
              lang="en"
              disabled={result !== null}
              onClick={() => onPick(option)}
              className={cn(
                "flex min-h-14 w-full items-center gap-3.5 rounded-xl border-2 px-3.5 text-left text-lg font-semibold transition-colors",
                !result && "border-line-strong bg-surface text-ink hover:border-ink/40",
                isAnswer && "border-good bg-good-soft text-good-ink",
                isMistake && "border-bad bg-bad-soft text-bad-ink",
                result && !isAnswer && !isMistake && "border-line bg-surface text-ink",
                result && !isAnswer && !isMistake && !option.note && "opacity-45",
              )}
            >
              <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-sunken text-[13px] text-ink-3 tabular-nums">
                {isAnswer ? <CheckIcon size={15} weight="bold" className="text-good-ink" /> : isMistake ? <XIcon size={15} weight="bold" className="text-bad-ink" /> : i + 1}
              </span>
              <span className="min-w-0 py-2 leading-snug">
                <span className={cn(isMistake && "line-through decoration-2")}>{option.word}</span>
                {result && option.note && <span className="mt-0.5 block text-sm leading-snug font-normal text-pretty text-ink-2">{option.note}</span>}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function reasonText(L: VocabLabels, reason: Reason): string {
  const { kind, ...values } = reason;
  return fill(L.run.reason[kind], values);
}

/** With the keyboard of a phone open there is little room: the answer must not stay below the edge. */
const showFromTop = (element: HTMLElement | null) => element?.scrollIntoView({ block: "start" });

function Feedback({ result, entry, L }: { result: Result; entry: ReadyEntry; L: VocabLabels }) {
  return (
    <div ref={showFromTop} role="status" className={cn("mt-5 scroll-mt-1 rounded-2xl px-4 py-3.5 ring-1", result.right ? "bg-good-soft ring-good/40" : "bg-surface ring-line-strong")}>
      <p className={cn("text-sm font-semibold", result.right ? "text-good-ink" : "text-ink-3")}>{result.right ? L.run.right : L.run.wrong}</p>
      <p lang="en" className="mt-0.5 text-2xl font-semibold tracking-[-0.02em] break-words text-ink">{label(entry.word)}</p>
      <p className="text-[15px]">
        <Pronunciation ipa={entry.ipa} partOfSpeech={entry.partOfSpeech} />
      </p>
      <p lang="uz-Latn" className="mt-1 text-[15px] font-medium text-ink-2">{entry.uzbek}</p>
      {result.reason && <p className="mt-2 text-sm leading-relaxed text-pretty text-ink-2">{reasonText(L, result.reason)}</p>}
    </div>
  );
}

/** The text field. It is the only thing that keeps the keyboard of a phone open, so it stays after the answer too. */
function Field({
  name,
  value,
  result,
  onChange,
  onEnter,
}: {
  name: string;
  value: string;
  result: Result | null;
  onChange: (text: string) => void;
  onEnter: () => void;
}) {
  return (
    <input
      type="text"
      lang="en"
      aria-label={name}
      placeholder={name}
      value={value}
      readOnly={result !== null}
      // On a phone the keyboard opens again for the next question.
      autoFocus
      autoCapitalize="off"
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
      enterKeyHint="done"
      data-gramm="false"
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing || event.key !== "Enter") return;
        event.preventDefault();
        if (!event.repeat) onEnter();
      }}
      className={cn(
        "mb-2.5 h-14 w-full rounded-2xl border-2 bg-surface px-4 text-xl font-medium text-ink outline-none placeholder:text-ink-4",
        result === null && "border-line-strong focus:border-brand",
        result?.right === true && "border-good text-good-ink",
        result?.right === false && "border-bad text-bad-ink",
      )}
    />
  );
}
