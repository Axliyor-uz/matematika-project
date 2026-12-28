"use client";

import Link from "next/link";
import { ArrowRightIcon, CaretDownIcon, CaretRightIcon, CheckCircleIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { ABOUT } from "@/content/sat/vocab/about";
import { SAT_INDEX } from "@/content/sat/vocab/load";
import { nextStep, progressOf, setOrder, setToContinue } from "@/content/sat/vocab/steps";
import { setName, type SatSetInfo } from "@/content/sat/vocab/words";
import { cn } from "@/lib/cn";
import { useStore } from "@/lib/local-store";
import { pillButton } from "../modal";
import { Choice } from "./controls";
import { goLabel, StepMarks, stepHref } from "./step-parts";
import { vocabSets } from "./store";
import { fill, type VocabLabels } from "./text";

const ORDER = setOrder(SAT_INDEX);
const PAGE = 6;

/** The set to go on with, and the button to its next step. */
export function ContinueSet({ L, base, className }: { L: VocabLabels; base: string; className?: string }) {
  const state = useStore(vocabSets);
  const next = setToContinue(state, ORDER);
  const S = L.set;
  return (
    <section aria-labelledby="vocab-continue" className={cn("flex flex-col", className)}>
      <h2 id="vocab-continue" className="sr-only">{S.continue}</h2>
      {next ? (
        <>
          <p className="text-[13px] font-medium text-ink-3">{setName(next.set)}</p>
          <p lang="en" className="mt-0.5 text-xl leading-snug font-semibold tracking-[-0.015em] text-pretty text-ink">{next.set.title}</p>
          <p lang="uz-Latn" className="mt-1.5 text-[15px] leading-relaxed text-pretty text-ink-2">{ABOUT[next.set.id]}</p>
          <StepMarks L={L} progress={progressOf(state, next.set.id)} className="mt-4" />
          <div className="mt-auto pt-5">
            <Link href={stepHref(base, next.set.id, next.step)} className={cn(pillButton.dark, "h-12 px-6")}>
              {goLabel(L, next.step, progressOf(state, next.set.id))} <ArrowRightIcon size={16} weight="bold" />
            </Link>
          </div>
        </>
      ) : (
        <p className="flex items-center gap-2 text-xl font-semibold text-ink">
          <CheckCircleIcon size={26} weight="fill" aria-hidden="true" className="shrink-0 text-good" /> {S.allDone}
        </p>
      )}
    </section>
  );
}

type Part = SatSetInfo["part"];

/** All sets, one part of the book at a time. */
export function SetList({ L, base }: { L: VocabLabels; base: string }) {
  const state = useStore(vocabSets);
  const [part, setPart] = useState<Part>(() => ORDER.find((set) => set.id === state.current)?.part ?? "sat-words");
  const [limit, setLimit] = useState(PAGE);
  const sets = ORDER.filter((set) => set.part === part);
  const finished = ORDER.filter((set) => nextStep(progressOf(state, set.id)) === null).length;
  const count = (one: Part) => ORDER.filter((set) => set.part === one).length;
  return (
    <section aria-labelledby="vocab-sets">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <h2 id="vocab-sets" className="text-lg font-semibold tracking-tight text-ink">
          {L.sets.title} <span className="font-medium text-ink-3 tabular-nums">· {finished} / {ORDER.length}</span>
        </h2>
        <Choice
          label={L.sets.part}
          quiet
          value={part}
          options={[
            { value: "sat-words", label: `SAT Words · ${count("sat-words")}` },
            { value: "college-panda", label: `College Panda · ${count("college-panda")}` },
          ]}
          onChange={(value) => {
            setPart(value);
            setLimit(PAGE);
          }}
        />
      </div>
      <ul className="mt-4 grid gap-3 lg:grid-cols-2">
        {sets.slice(0, limit).map((set) => (
          <li key={set.id} className="min-w-0">
            <Link
              href={`${base}/${set.id}`}
              className="flex h-full items-center gap-4 rounded-[1.5rem] bg-surface px-5 py-4 shadow-card ring-1 ring-line transition-colors hover:bg-sunken/60"
            >
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] font-medium text-ink-3">
                  {setName(set)}
                  {set.ready && <span className="inline-flex h-5 items-center rounded-full bg-brand-soft px-2 text-xs font-semibold text-brand-ink">{L.sets.readyTag}</span>}
                </span>
                <span lang="en" className="mt-0.5 block text-[17px] leading-snug font-semibold text-pretty text-ink">{set.title}</span>
                <span lang="uz-Latn" className="mt-1 block text-sm leading-relaxed text-pretty text-ink-2">{ABOUT[set.id]}</span>
                <StepMarks L={L} progress={progressOf(state, set.id)} className="mt-2.5" />
              </span>
              <CaretRightIcon size={18} weight="bold" className="shrink-0 text-ink-3" />
            </Link>
          </li>
        ))}
      </ul>
      {sets.length > limit && (
        <div className="mt-5 flex justify-center">
          <button type="button" onClick={() => setLimit((n) => n + PAGE)} className={cn(pillButton.soft, "h-10 text-sm")}>
            {fill(L.sets.more, { n: Math.min(PAGE, sets.length - limit) })}
            <CaretDownIcon size={14} weight="bold" />
          </button>
        </div>
      )}
    </section>
  );
}
