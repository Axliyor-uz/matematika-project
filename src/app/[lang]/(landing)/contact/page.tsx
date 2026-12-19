import type { Metadata } from "next";
import { ChatsCircleIcon } from "@phosphor-icons/react/ssr";
import { InfoPage } from "@/components/info/info-page";
import { getDictionary } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.info.contact.title };
}

export default async function ContactPage() {
  const t = await getDictionary();
  const page = t.info.contact;
  return <InfoPage icon={ChatsCircleIcon} tone="gold" title={page.title} text={page.text} status={page.status} />;
}
