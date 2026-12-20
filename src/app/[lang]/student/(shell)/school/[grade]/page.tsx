import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { gradeLabel } from "@/content/education";
import { gradeTopics, gradesWithTopics } from "@/content/topics";
import { TeacherGrade } from "@/components/teacher/school";
import { TeacherSkeleton } from "@/components/teacher/skeleton";
import { getDictionary, getLocale } from "@/i18n/server";

type Props = PageProps<"/[lang]/student/school/[grade]">;

export async function generateStaticParams() {
  return gradesWithTopics.map((grade) => ({ grade: String(grade) }));
}

async function readGrade(params: Props["params"]) {
  const grade = Number((await params).grade);
  if (!gradeTopics[grade]) notFound();
  return grade;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [t, grade] = await Promise.all([getDictionary(), readGrade(params)]);
  return { title: gradeLabel(t.school.grade, grade) };
}

/** Params are URL data: read them inside Suspense so the shell stays shared. */
export default function StudentGradePage({ params }: Props) {
  return (
    <Suspense fallback={<TeacherSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Props["params"] }) {
  const [t, locale, grade] = await Promise.all([
    getDictionary(),
    getLocale(),
    readGrade(params),
  ]);
  return <TeacherGrade role="student" t={t} locale={locale} grade={grade} />;
}
