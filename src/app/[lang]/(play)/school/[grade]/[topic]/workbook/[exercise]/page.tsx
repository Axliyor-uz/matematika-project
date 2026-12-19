import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { workbookExercise, workbookFor } from "@/content/workbook";
import { getDictionary, getLocale } from "@/i18n/server";
import { topicsWithContent, workbookPlayerFor } from "@/lessons";

/** Every topic/exercise pair that has an interactive workbook player. */
export async function generateStaticParams() {
  return topicsWithContent()
    .filter(({ grade, slug }) => workbookPlayerFor(grade, slug))
    .flatMap(({ grade, slug }) =>
      (workbookFor(grade, slug) ?? []).map((ex) => ({ grade: String(grade), topic: slug, exercise: String(ex.n) })),
    );
}

async function readExercise(params: PageProps<"/[lang]/school/[grade]/[topic]/workbook/[exercise]">["params"]) {
  const { grade: g, topic: slug, exercise: e } = await params;
  const grade = Number(g);
  const n = Number(e);
  const ex = workbookExercise(grade, slug, n);
  const Player = workbookPlayerFor(grade, slug);
  if (!ex || !Player) notFound();
  return { grade, slug, n, ex, Player };
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/school/[grade]/[topic]/workbook/[exercise]">): Promise<Metadata> {
  const [locale, { ex }] = await Promise.all([getLocale(), readExercise(params)]);
  return { title: `${ex.n}. ${ex.title[locale]}` };
}

/** Params are URL data: read them inside Suspense so navigation stays instant. */
export default function WorkbookExercisePage({ params }: PageProps<"/[lang]/school/[grade]/[topic]/workbook/[exercise]">) {
  return (
    <Suspense fallback={<div aria-hidden="true" className="min-h-dvh bg-paper" />}>
      <WorkbookExercisePageContent params={params} />
    </Suspense>
  );
}

async function WorkbookExercisePageContent({ params }: { params: PageProps<"/[lang]/school/[grade]/[topic]/workbook/[exercise]">["params"] }) {
  const [t, locale, { grade, slug, n, Player }] = await Promise.all([getDictionary(), getLocale(), readExercise(params)]);
  return <Player n={n} locale={locale} backHref={`/${locale}/school/${grade}/${slug}/workbook`} labels={t.lesson} />;
}
