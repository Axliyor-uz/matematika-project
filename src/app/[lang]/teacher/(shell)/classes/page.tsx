import type { Metadata } from "next";
import { bandOf, gradeLabel, grades } from "@/content/education";
import { TeacherClasses, type ClassGrade } from "@/components/teacher/classes";
import { teacherLibrary } from "@/components/teacher/library";
import { getDictionary, getLocale } from "@/i18n/server";
import { routes } from "@/lib/routes";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.teacher.classes.title };
}

/** My classes: grades 1–11, each with its ready topics (they link into the teacher area). */
export default async function TeacherClassesPage() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  const library = teacherLibrary(locale);
  const classGrades: ClassGrade[] = grades.map((n) => {
    const g = library.find((x) => x.grade === n);
    return {
      n,
      label: gradeLabel(t.school.grade, n),
      band: bandOf(n),
      topics: (g?.chapters ?? []).flatMap((c) =>
        c.topics.map((topic) => ({
          slug: topic.slug,
          title: topic.title,
          chapter: c.title,
          href: routes.teacherSchool(locale, n, topic.slug),
        })),
      ),
    };
  });

  return <TeacherClasses grades={classGrades} labels={t.teacher.classes} />;
}
