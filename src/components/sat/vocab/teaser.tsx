"use client";

import Link from "next/link";
import { ArrowRightIcon, TranslateIcon } from "@phosphor-icons/react";
import type { CSSProperties } from "react";
import { dueKeys } from "@/content/sat/vocab/progress";
import { VOCAB_TOTAL } from "@/content/sat/vocab/words";
import { cn } from "@/lib/cn";
import { useStore } from "@/lib/local-store";
import { pillButton } from "../modal";
import { useToday } from "./hooks";
import { vocabulary } from "./store";
import type { VocabLabels } from "./text";

/** "SAT English Vocabularies" on the SAT page: what it is, how far the learner is, and the way in. */
export function SatVocabularies({ L, href }: { L: VocabLabels; href: string }) {
  const sat = useStore(vocabulary);
  const today = useToday();
  const started = Object.keys(sat.words).length;
  const due = today === "" ? 0 : dueKeys(sat, today).length;
  const stats: [number, string][] = [
    [VOCAB_TOTAL.words, L.stats.words],
    [VOCAB_TOTAL.sets, L.stats.sets],
    ...(started > 0 ? [[started, L.stats.started] as [number, string]] : []),
  ];
  return (
    <section
      aria-labelledby="sat-vocab"
      style={{ "--tone": "var(--color-mod-teal)" } as CSSProperties}
      className="flex flex-col gap-5 rounded-[1.5rem] bg-[linear-gradient(120deg,color-mix(in_oklab,var(--tone)_14%,var(--color-surface)),var(--color-surface)_70%)] p-5 shadow-card ring-1 ring-line sm:p-7 md:flex-row md:items-center"
    >
      <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-2xl bg-(--tone) text-white">
        <TranslateIcon size={30} weight="duotone" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 id="sat-vocab" lang="en" className="text-[1.35rem] leading-tight font-semibold tracking-[-0.02em] text-ink">{L.title}</h2>
        <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-pretty text-ink-2">{L.lead}</p>
        <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {stats.map(([n, name]) => (
            <div key={name} className="flex items-baseline gap-1.5">
              <dd className="font-semibold text-ink tabular-nums">{n}</dd>
              <dt className="text-ink-3">{name}</dt>
            </div>
          ))}
          {due > 0 && (
            <div className="flex items-baseline gap-1.5 text-gold-ink">
              <dd className="font-semibold tabular-nums">{due}</dd>
              <dt className="font-medium">{L.stats.due}</dt>
            </div>
          )}
        </dl>
      </div>
      <Link href={href} className={cn(pillButton.dark, "h-12 shrink-0 self-start px-6 md:self-center")}>
        {L.open} <ArrowRightIcon size={16} weight="bold" />
      </Link>
    </section>
  );
}
