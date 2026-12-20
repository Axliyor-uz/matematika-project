import type { Metadata } from "next";
import { Suspense } from "react";
import { TeacherTopicWorkbook } from "@/components/teacher/school";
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
  return teacherTopicParams("workbook");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [t, locale, { topic }] = await Promise.all([
    getDictionary(),
    getLocale(),
    readTeacherTopic(params, "workbook"),
  ]);
  const name = (topic.subtitle ?? topic.title)[locale];
  return { title: `${t.school.workbook} · ${name}` };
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
    readTeacherTopic(params, "workbook"),
  ]);
  return (
    <TeacherTopicWorkbook role="student" t={t} locale={locale} grade={grade} slug={slug} />
  );
}
