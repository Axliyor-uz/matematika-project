import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ABOUT } from "@/content/sat/vocab/about";
import { loadSet, loadWordList, SAT_INDEX } from "@/content/sat/vocab/load";
import { corrected } from "@/content/sat/vocab/misprints";
import { buildPassage, buildQuiz, readingTime } from "@/content/sat/vocab/reading";
import { setOrder } from "@/content/sat/vocab/steps";
import { setName, type SatSetInfo } from "@/content/sat/vocab/words";
import { getDictionary } from "@/i18n/server";
import { TeacherSkeleton } from "../../teacher/skeleton";
import { VocabQuiz } from "./quiz";
import { VocabReader } from "./reader";
import { VocabSet, type SetLink } from "./set-page";

/*
 * The pages of one set, for the public, the student and the teacher area. The set is read on the server, and the
 * words in the texts get their meanings there. `base` is the words page of the area: "/uz/certificate/sat/vocab".
 */

type SetParams = Promise<{ set: string }>;
type StepParams = Promise<{ set: string; step: string }>;

const ORDER = setOrder(SAT_INDEX);
const STEPS = ["read", "quiz"] as const;

export const setParams = () => ORDER.map(({ id }) => ({ set: id }));
export const stepParams = () => ORDER.flatMap(({ id }) => STEPS.map((step) => ({ set: id, step })));

async function readSet(params: SetParams) {
  const { set: id } = await params;
  const place = ORDER.findIndex((set) => set.id === id);
  if (place < 0) notFound();
  const file = corrected(await loadSet(id));
  return { file, name: setName(ORDER[place]), previous: ORDER[place - 1], next: ORDER[place + 1] };
}

export async function setMetadata(params: SetParams): Promise<Metadata> {
  const { file } = await readSet(params);
  return { title: file.title };
}

const linkTo = (base: string, set: SatSetInfo | undefined): SetLink | null => (set ? { name: setName(set), href: `${base}/${set.id}` } : null);

/** Params are URL data: they are read inside Suspense. */
export function VocabSetView(props: { params: SetParams; base: string }) {
  return (
    <Suspense fallback={<TeacherSkeleton />}>
      <SetContent {...props} />
    </Suspense>
  );
}

async function SetContent({ params, base }: { params: SetParams; base: string }) {
  const [t, { file, name, previous, next }] = await Promise.all([getDictionary(), readSet(params)]);
  return (
    <VocabSet
      L={t.teacher.sat.vocab}
      base={base}
      id={file.id}
      name={name}
      title={file.title}
      about={ABOUT[file.id]}
      words={file.words}
      minutes={readingTime(file)}
      questions={file.quiz.length}
      previous={linkTo(base, previous)}
      next={linkTo(base, next)}
    />
  );
}

/** The passage or the quiz of a set, on the full screen. */
export function VocabStepView(props: { params: StepParams; base: string }) {
  return (
    <Suspense fallback={<div aria-hidden="true" className="min-h-dvh bg-paper" />}>
      <StepContent {...props} />
    </Suspense>
  );
}

async function StepContent({ params, base }: { params: StepParams; base: string }) {
  const { step } = await params;
  if (!STEPS.some((one) => one === step)) notFound();
  const [t, { file, name, next }, all] = await Promise.all([getDictionary(), readSet(params), loadWordList()]);
  const L = t.teacher.sat.vocab;
  const setHref = `${base}/${file.id}`;
  if (step === "read") {
    return <VocabReader L={L} id={file.id} name={name} passage={buildPassage(file, all)} setHref={setHref} quizHref={`${setHref}/quiz`} />;
  }
  return <VocabQuiz L={L} id={file.id} name={name} questions={buildQuiz(file, all)} setHref={setHref} next={linkTo(base, next)} />;
}
