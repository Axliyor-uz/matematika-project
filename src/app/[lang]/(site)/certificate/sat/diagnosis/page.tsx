import type { Metadata } from "next";
import { SatDiagnosis } from "@/components/sat/diagnosis";
import { getDictionary, getLocale } from "@/i18n/server";
import { routes } from "@/lib/routes";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.teacher.sat.diagnosis.title };
}

export default async function SatDiagnosisPage() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  const d = t.teacher.sections.sat;
  const hub = routes.certificate(locale, "sat");
  return (
    <SatDiagnosis
      labels={t.teacher.sat}
      domainTitle={{ algebra: d.algebra.title, advanced: d.advanced.title, data: d.data.title, geometry: d.geometry.title }}
      locale={locale}
      hubHref={hub}
      runBase={hub}
    />
  );
}
