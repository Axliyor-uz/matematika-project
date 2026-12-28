import type { Metadata } from "next";
import { SatHub } from "@/components/sat/hub";
import { getDictionary, getLocale } from "@/i18n/server";
import { routes } from "@/lib/routes";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.home.programs.items.sat.title };
}

export default async function SatPage() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  const d = t.teacher.sections.sat;
  const hub = routes.certificate(locale, "sat");
  return (
    <SatHub
      labels={t.teacher.sat}
      domainTitle={{ algebra: d.algebra.title, advanced: d.advanced.title, data: d.data.title, geometry: d.geometry.title }}
      locale={locale}
      runBase={hub}
      resultBase={`${hub}/result`}
      diagnosisHref={`${hub}/diagnosis`}
      vocabHref={`${hub}/vocab`}
    />
  );
}
