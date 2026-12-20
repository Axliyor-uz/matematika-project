import type { Metadata } from "next";
import { MilliyHub } from "@/components/milliy/hub";
import { allMilliyLabels } from "@/components/milliy/labels";
import { getDictionary, getLocale } from "@/i18n/server";
import { routes } from "@/lib/routes";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.home.programs.items.certificate.title };
}

/** The default tab: national certificate practice papers. */
export default async function CertificatePage() {
  const locale = await getLocale();
  const hub = routes.certificate(locale);
  return <MilliyHub labels={allMilliyLabels()} locale={locale} runBase={hub} resultBase={`${hub}/result`} />;
}
