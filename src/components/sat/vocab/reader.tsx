"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SpeakerHighIcon, StopIcon, XIcon } from "@phosphor-icons/react";
import { paragraphText, type Gloss, type Passage } from "@/content/sat/vocab/reading";
import { finishStep } from "@/content/sat/vocab/steps";
import { cn } from "@/lib/cn";
import { Switch } from "./controls";
import { Buttons, Frame } from "./frame";
import { useKeys } from "./hooks";
import { useSpeaker, type Speaker } from "./speaker";
import { vocabSets } from "./store";
import type { VocabLabels } from "./text";
import { Listen } from "./word-card";

/** The passage of a set. The words of the set are marked, and a tap on one shows its meaning above the buttons. */
export function VocabReader({
  L,
  id,
  name,
  passage,
  setHref,
  quizHref,
}: {
  L: VocabLabels;
  id: string;
  name: string;
  passage: Passage;
  setHref: string;
  quizHref: string;
}) {
  const R = L.read;
  const router = useRouter();
  const speaker = useSpeaker();
  const [marks, setMarks] = useState(true);
  /** The marked word that is open: its paragraph, its place there, and its meaning. */
  const [open, setOpen] = useState<{ at: string; gloss: Gloss } | null>(null);
  const [heard, setHeard] = useState<number | null>(null);
  const openWord = useRef<HTMLButtonElement>(null);

  // The meaning needs room at the bottom. The word that was tapped must stay in sight.
  useEffect(() => {
    openWord.current?.scrollIntoView({ block: "nearest" });
  }, [open]);
  const close = () => setOpen(null);
  useKeys({ Escape: open ? close : undefined });

  function toQuiz() {
    vocabSets.set((state) => finishStep(state, id, "passage"));
    router.push(quizHref);
  }

  return (
    <Frame
      text
      title={`${name}: ${passage.title}`}
      step={R.step}
      progress={name}
      back={{ href: setHref, label: R.back }}
      footer={
        <>
          {open && <Meaning key={open.at} L={L} gloss={open.gloss} speaker={speaker} onClose={close} />}
          <Buttons main={{ label: R.toQuiz, onPress: toQuiz }} />
        </>
      }
    >
      <article className="mb-auto pb-6">
        <h2 lang="en" className="text-[clamp(1.6rem,1.35rem+1.2vw,2.1rem)] leading-tight font-semibold tracking-[-0.025em] text-balance text-ink">{passage.title}</h2>
        {passage.subtitle && <p lang="en" className="mt-2 text-[17px] leading-relaxed text-pretty text-ink-2">{passage.subtitle}</p>}
        <div className="mt-3">
          <Switch
            label={R.marks}
            on={marks}
            onChange={(on) => {
              setMarks(on);
              close();
            }}
          />
        </div>
        <div lang="en" className="mt-5 space-y-5 text-[1.125rem] leading-[1.8] text-ink">
          {passage.paragraphs.map((pieces, p) => {
            const playing = heard === p && speaker.speaking;
            const { play } = speaker;
            return (
              <p key={p}>
                {pieces.map((piece, i) => {
                  if (typeof piece === "string") return piece;
                  if (!marks) return piece.text;
                  const at = `${p}-${i}`;
                  const isOpen = open?.at === at;
                  return (
                    <button
                      key={at}
                      ref={isOpen ? openWord : undefined}
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpen(isOpen ? null : { at, gloss: piece.gloss })}
                      className={cn(
                        "scroll-my-6 rounded px-0.5 font-semibold underline decoration-brand/50 decoration-2 underline-offset-4 transition-colors",
                        isOpen ? "bg-brand text-on-brand no-underline" : "text-brand-ink hover:bg-brand-soft dark:text-brand",
                      )}
                    >
                      {piece.text}
                    </button>
                  );
                })}
                {play && (
                  <button
                    type="button"
                    lang="uz-Latn"
                    aria-label={playing ? R.stop : R.listen}
                    title={playing ? R.stop : R.listen}
                    onClick={() => {
                      if (playing) return speaker.stop();
                      setHeard(p);
                      play(paragraphText(pieces));
                    }}
                    className={cn("ml-1.5 inline-grid size-9 place-items-center rounded-full align-middle text-brand hover:bg-brand-tint", playing && "bg-brand-soft")}
                  >
                    {playing ? <StopIcon size={16} weight="fill" /> : <SpeakerHighIcon size={18} weight="duotone" />}
                  </button>
                )}
              </p>
            );
          })}
        </div>
      </article>
    </Frame>
  );
}

/** What the word means. It stays above the buttons, where the thumb is, and never covers the text. */
function Meaning({ L, gloss, speaker, onClose }: { L: VocabLabels; gloss: Gloss; speaker: Speaker; onClose: () => void }) {
  return (
    <div role="status" className="mb-2.5 max-h-[40dvh] animate-in overflow-y-auto rounded-2xl bg-surface py-2 pr-2 pl-4 shadow-pop ring-1 ring-line-strong duration-150 fade-in-0 motion-reduce:animate-none">
      <div className="flex items-center gap-1">
        <p lang="en" className="min-w-0 flex-1 text-xl font-semibold tracking-[-0.015em] break-words text-ink">{gloss.word}</p>
        <Listen text={gloss.word.replace(/[()]/g, "")} name={L.card.listenWord} speaker={speaker} />
        <button type="button" onClick={onClose} aria-label={L.read.close} title={L.read.close} className="grid size-11 shrink-0 place-items-center rounded-full text-ink-3 hover:bg-sunken">
          <XIcon size={16} weight="bold" />
        </button>
      </div>
      {gloss.uzbek && <p lang="uz-Latn" className="text-[17px] font-semibold text-brand-ink dark:text-brand">{gloss.uzbek}</p>}
      <p lang="en" className="pr-3 pb-1.5 text-[15px] leading-relaxed text-pretty text-ink-2">{gloss.meaning}</p>
    </div>
  );
}
