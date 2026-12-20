import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { findTopic } from "@/content/topics";
import { getDictionary, getLocale } from "@/i18n/server";
import { EmbeddedLesson } from "@/components/lesson/lesson-player";
import { TeacherSkeleton } from "@/components/teacher/skeleton";
import { lessonFor, topicsWithContent } from "@/lessons";
import { routes } from "@/lib/routes";

type Props = PageProps<"/[lang]/student/school/[grade]/[topic]/book">;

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

/** The interactive lesson inside the student frame; its own button expands it to full screen. */
export default function StudentLessonPage({ params }: Props) {
  return (
    <Suspense fallback={<TeacherSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Props["params"] }) {
  const [t, locale, { grade, slug, Lesson }] = await Promise.all([getDictionary(), getLocale(), readTopic(params)]);
  return (
    <EmbeddedLesson>
      <Lesson locale={locale} backHref={routes.areaSchool(locale, "student", grade, slug)} labels={t.lesson} />
    </EmbeddedLesson>
  );
}
