import type { Metadata } from "next";
import { MilliyHub } from "@/components/milliy/hub";
import { allMilliyLabels } from "@/components/milliy/labels";
import { getDictionary, getLocale } from "@/i18n/server";
import { routes } from "@/lib/routes";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.teacher.nav.certificate };
}

export default async function StudentCertificatePage() {
  const locale = await getLocale();
  const hub = routes.area(locale, "student", "certificate");
  return <MilliyHub labels={allMilliyLabels()} locale={locale} runBase={hub} resultBase={`${hub}/result`} />;
}
