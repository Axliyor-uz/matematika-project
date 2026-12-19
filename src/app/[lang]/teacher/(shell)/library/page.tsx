import type { Metadata } from "next";
import { TeacherMaterials } from "@/components/teacher/materials";
import { getDictionary, getLocale } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.teacher.pages.library.title };
}

export default async function TeacherLibraryPage() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  return <TeacherMaterials t={t} locale={locale} kind="library" />;
}
