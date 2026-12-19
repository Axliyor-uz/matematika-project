import type { Metadata } from "next";
import { BuildingsIcon } from "@phosphor-icons/react/ssr";
import { InfoPage } from "@/components/info/info-page";
import { getDictionary } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.info.about.title };
}

export default async function AboutPage() {
  const t = await getDictionary();
  const page = t.info.about;
  return <InfoPage icon={BuildingsIcon} tone="brand" title={page.title} text={page.text} status={page.status} />;
}
