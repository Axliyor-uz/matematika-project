import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { findTopic } from "@/content/topics";
import { getDictionary, getLocale } from "@/i18n/server";
import { lessonFor, topicsWithContent } from "@/lessons";
import { routes } from "@/lib/routes";

type Props = PageProps<"/[lang]/teacher/school/[grade]/[topic]/book">;

export async function generateStaticParams() {
  return topicsWithContent()
    .filter(({ grade, slug }) => lessonFor(grade, slug))
    .map(({ grade, slug }) => ({ grade: String(grade), topic: slug }));
}

async function readTopic(params: Props["params"]) {
  const { grade: g, topic: slug } = await params;
  const grade = Number(g);
  const topic = findTopic(grade, slug);
  const Lesson = lessonFor(grade, slug);
  if (!topic || !Lesson) notFound();
  return { grade, slug, topic, Lesson };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [locale, { topic }] = await Promise.all([getLocale(), readTopic(params)]);
  return { title: (topic.subtitle ?? topic.title)[locale] };
}

/** Params are URL data: read them inside Suspense so navigation stays instant. */
export default function TeacherLessonPage({ params }: Props) {
  return (
    <Suspense fallback={<div aria-hidden="true" className="min-h-dvh bg-paper" />}>
      <TeacherLessonPageContent params={params} />
    </Suspense>
  );
}

async function TeacherLessonPageContent({ params }: { params: Props["params"] }) {
  const [t, locale, { grade, slug, Lesson }] = await Promise.all([getDictionary(), getLocale(), readTopic(params)]);
  return <Lesson locale={locale} backHref={routes.teacherSchool(locale, grade, slug)} labels={t.lesson} />;
}
