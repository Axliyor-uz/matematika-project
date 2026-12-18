import type { Metadata } from "next";
import { getDictionary, getLocale } from "@/i18n/server";
import { LevelPage } from "@/components/catalog/level-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.levels.university.title };
}

export default async function UniversityPage() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);

  return (
    <LevelPage title={t.levels.university.title} back={{ href: `/${locale}`, label: t.nav.home }} />
  );
}
