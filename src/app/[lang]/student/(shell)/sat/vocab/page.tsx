import type { Metadata } from "next";
import { VocabHub } from "@/components/sat/vocab/hub";
import { getDictionary, getLocale } from "@/i18n/server";
import { routes } from "@/lib/routes";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.teacher.sat.vocab.title };
}

export default async function Page() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  const hub = routes.area(locale, "student", "sat");
  return <VocabHub labels={t.teacher.sat.vocab} locale={locale} satHref={hub} base={`${hub}/vocab`} />;
}
