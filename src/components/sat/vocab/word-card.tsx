"use client";

import { LightbulbIcon, SpeakerHighIcon } from "@phosphor-icons/react";
import { gapOf } from "@/content/sat/vocab/check";
import { isReady, label, type SatEntry } from "@/content/sat/vocab/words";
import { cn } from "@/lib/cn";
import type { Speaker } from "./speaker";
import type { VocabLabels } from "./text";

export function Listen({ text, name, speaker }: { text: string; name: string; speaker: Speaker }) {
  const { play } = speaker;
  if (!play) return null;
  return (
    <button
      type="button"
      aria-label={name}
      title={name}
      onClick={() => play(text)}
      className="grid size-11 shrink-0 place-items-center rounded-full text-brand transition-colors hover:bg-brand-tint active:bg-brand-soft"
    >
      <SpeakerHighIcon size={20} weight="duotone" />
    </button>
  );
}

/** How a word sounds, and what kind of word it is. */
export function Pronunciation({ ipa, partOfSpeech }: { ipa: string; partOfSpeech: string }) {
  return (
    <span lang="en" className="text-ink-3">
      <span className="font-medium">{ipa}</span> <i>{partOfSpeech}</i>
    </span>
  );
}

/**
 * Everything about one word, like an entry in a dictionary: the word and its sound, the Uzbek translation, the
 * meaning, the example with the word in colour, synonyms or antonyms, and the tip. A set that is not ready has
 * no translation, IPA or tip yet, and then only the English part is shown.
 */
export function WordCard({ entry, L, speaker, className }: { entry: SatEntry; L: VocabLabels; speaker: Speaker; className?: string }) {
  const ready = isReady(entry);
  const shown = label(entry.word);
  const example = gapOf(entry);
  return (
    <article className={cn("min-w-0 rounded-[1.5rem] bg-surface p-5 shadow-card ring-1 ring-line sm:p-6", className)}>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h3 lang="en" className="text-[1.65rem] leading-tight font-semibold tracking-[-0.02em] break-words text-ink">{shown}</h3>
          {ready && (
            <p className="mt-1 text-[15px]">
              <Pronunciation ipa={entry.ipa} partOfSpeech={entry.partOfSpeech} />
            </p>
          )}
        </div>
        <Listen text={shown.replace(/[()]/g, "")} name={L.card.listenWord} speaker={speaker} />
      </div>
      {ready && <p lang="uz-Latn" className="mt-3 text-lg font-semibold text-brand-ink dark:text-brand">{entry.uzbek}</p>}
      <p lang="en" className="mt-1.5 text-[15px] leading-relaxed text-pretty text-ink-2">{entry.meaning}</p>
      <div className="mt-4 flex items-start gap-2 border-t border-line pt-4">
        <p lang="en" className="min-w-0 flex-1 text-[17px] leading-relaxed text-pretty text-ink">
          {example ? (
            <>
              {example.before}
              <mark className="rounded bg-brand-soft px-1 text-brand-ink">{example.form}</mark>
              {example.after}
            </>
          ) : (
            entry.example
          )}
        </p>
        <Listen text={entry.example} name={L.card.listenExample} speaker={speaker} />
      </div>
      {(entry.synonyms.length > 0 || entry.antonyms.length > 0) && (
        <dl className="mt-3 grid gap-1 text-sm">
          {entry.synonyms.length > 0 && <Related name={L.card.synonyms} words={entry.synonyms} />}
          {entry.antonyms.length > 0 && <Related name={L.card.antonyms} words={entry.antonyms} />}
        </dl>
      )}
      {ready && (
        <p className="mt-4 flex gap-2.5 rounded-xl bg-gold-soft px-3.5 py-3 text-sm leading-relaxed text-gold-ink">
          <LightbulbIcon size={18} weight="duotone" className="mt-0.5 shrink-0" aria-label={L.card.tip} />
          <span lang="en">{entry.tip}</span>
        </p>
      )}
    </article>
  );
}

function Related({ name, words }: { name: string; words: readonly string[] }) {
  return (
    <div className="flex gap-2">
      <dt className="w-24 shrink-0 text-ink-3">{name}</dt>
      <dd lang="en" className="min-w-0 break-words text-ink-2">{words.join(", ")}</dd>
    </div>
  );
}
