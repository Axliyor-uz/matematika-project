import type { Metadata } from "next";
import { VocabSession } from "@/components/sat/vocab/session";
import { getDictionary, getLocale } from "@/i18n/server";
import { routes } from "@/lib/routes";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.teacher.sat.vocab.title };
}

/** The full-screen practice of the SAT words: today's reviews, then a group of new words. */
export default async function Page() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  const hub = routes.area(locale, "student", "sat");
  return <VocabSession L={t.teacher.sat.vocab} hubHref={`${hub}/vocab`} />;
}
