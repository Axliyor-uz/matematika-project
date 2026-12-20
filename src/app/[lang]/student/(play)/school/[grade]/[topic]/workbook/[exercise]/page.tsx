import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { workbookExercise, workbookFor } from "@/content/workbook";
import { getDictionary, getLocale } from "@/i18n/server";
import { topicsWithContent, workbookPlayerFor } from "@/lessons";
import { routes } from "@/lib/routes";

type Props = PageProps<"/[lang]/student/school/[grade]/[topic]/workbook/[exercise]">;

export async function generateStaticParams() {
  return topicsWithContent()
    .filter(({ grade, slug }) => workbookPlayerFor(grade, slug))
    .flatMap(({ grade, slug }) =>
      (workbookFor(grade, slug) ?? []).map((ex) => ({ grade: String(grade), topic: slug, exercise: String(ex.n) })),
    );
}

async function readExercise(params: Props["params"]) {
  const { grade: g, topic: slug, exercise: e } = await params;
  const grade = Number(g);
  const n = Number(e);
  const ex = workbookExercise(grade, slug, n);
  const Player = workbookPlayerFor(grade, slug);
  if (!ex || !Player) notFound();
  return { grade, slug, n, ex, Player };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [locale, { ex }] = await Promise.all([getLocale(), readExercise(params)]);
  return { title: `${ex.n}. ${ex.title[locale]}` };
}

/** Params are URL data: read them inside Suspense so navigation stays instant. */
export default function StudentExercisePage({ params }: Props) {
  return (
    <Suspense fallback={<div aria-hidden="true" className="min-h-dvh bg-paper" />}>
      <StudentExercisePageContent params={params} />
    </Suspense>
  );
}

async function StudentExercisePageContent({ params }: { params: Props["params"] }) {
  const [t, locale, { grade, slug, n, Player }] = await Promise.all([getDictionary(), getLocale(), readExercise(params)]);
  return <Player n={n} locale={locale} backHref={routes.areaSchool(locale, "student", grade, slug, "workbook")} labels={t.lesson} />;
}
