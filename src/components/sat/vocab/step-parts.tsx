"use client";

import { CheckCircleIcon, CircleIcon } from "@phosphor-icons/react";
import { isDone, SET_STEPS, type SetProgress, type SetStep } from "@/content/sat/vocab/steps";
import { cn } from "@/lib/cn";
import { fill, type VocabLabels } from "./text";

/** The address of a step of a set. `base` is the words page: "/uz/certificate/sat/vocab". */
export const stepHref = (base: string, id: string, step: SetStep) =>
  step === "words" ? `${base}/${id}` : `${base}/${id}/${step === "passage" ? "read" : "quiz"}`;

/** What the button to a step says. A quiz can be open already. */
export function goLabel(L: VocabLabels, step: SetStep, progress: SetProgress): string {
  if (step === "quiz" && progress.picks.length > 0) return L.set.resume;
  return L.set.go[step];
}

/** "Words ✓  Passage ✓  Quiz 8 / 10". Nothing for a set that was not started. */
export function StepMarks({ L, progress, className }: { L: VocabLabels; progress: SetProgress; className?: string }) {
  if (!SET_STEPS.some((step) => isDone(progress, step))) return null;
  return (
    <ul className={cn("flex flex-wrap gap-x-4 gap-y-1 text-[13px] font-medium", className)}>
      {SET_STEPS.map((step) => {
        const done = isDone(progress, step);
        return (
          <li key={step} className={cn("inline-flex items-center gap-1", done ? "text-good-ink" : "text-ink-3")}>
            {done ? <CheckCircleIcon size={15} weight="fill" aria-label={L.set.done} /> : <CircleIcon size={15} aria-hidden="true" />}
            {L.steps[step]}
            {step === "quiz" && progress.best && <span className="tabular-nums">{fill(L.quiz.score, { ...progress.best })}</span>}
          </li>
        );
      })}
    </ul>
  );
}
