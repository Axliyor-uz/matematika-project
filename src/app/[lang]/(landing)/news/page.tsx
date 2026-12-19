import type { Metadata } from "next";
import { NewspaperIcon } from "@phosphor-icons/react/ssr";
import { InfoPage } from "@/components/info/info-page";
import { getDictionary } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.info.news.title };
}

export default async function NewsPage() {
  const t = await getDictionary();
  const page = t.info.news;
  return <InfoPage icon={NewspaperIcon} tone="uni" title={page.title} text={page.text} status={page.status} />;
}
