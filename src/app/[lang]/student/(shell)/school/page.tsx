import type { Metadata } from "next";
import { TeacherSchool } from "@/components/teacher/school";
import { getDictionary, getLocale } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.teacher.nav.school };
}

export default async function StudentSchoolPage() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  return <TeacherSchool role="student" t={t} locale={locale} />;
}
