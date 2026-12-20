import type { Metadata } from "next";
import { TeacherDashboard } from "@/components/teacher/dashboard";
import { getDictionary, getLocale } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.teacher.nav.dashboard };
}

/** Student dashboard: the student area home. */
export default async function StudentPage() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  return (
    <TeacherDashboard role="student" t={t} locale={locale} name={t.account.defaultName} />
  );
}
