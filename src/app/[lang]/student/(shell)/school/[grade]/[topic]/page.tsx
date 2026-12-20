import type { Metadata } from "next";
import { Suspense } from "react";
import { TeacherTopic } from "@/components/teacher/school";
import {
  readTeacherTopic,
  teacherTopicParams,
} from "@/components/teacher/read-topic";
import { TeacherSkeleton } from "@/components/teacher/skeleton";
import { getDictionary, getLocale } from "@/i18n/server";

type Props = {
  params: Promise<{ lang: string; grade: string; topic: string }>;
};

export async function generateStaticParams() {
  return teacherTopicParams("any");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [locale, { topic }] = await Promise.all([
    getLocale(),
    readTeacherTopic(params, "any"),
  ]);
  const name = (topic.subtitle ?? topic.title)[locale];
  return { title: name };
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<TeacherSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Props) {
  const [t, locale, { grade, slug }] = await Promise.all([
    getDictionary(),
    getLocale(),
    readTeacherTopic(params, "any"),
  ]);
  return <TeacherTopic role="student" t={t} locale={locale} grade={grade} slug={slug} />;
}
