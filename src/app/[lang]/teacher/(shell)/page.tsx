import type { Metadata } from "next";
import { TeacherDashboard } from "@/components/teacher/dashboard";
import { getDictionary, getLocale } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.teacher.nav.dashboard };
}

/** Teacher dashboard: the teacher's own page, not the public preview. */
export default async function TeacherPage() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  return (
    <TeacherDashboard t={t} locale={locale} name={t.account.defaultName} />
  );
}
