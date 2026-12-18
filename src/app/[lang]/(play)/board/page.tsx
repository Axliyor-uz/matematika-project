import type { Metadata } from "next";
import { getLocale } from "@/i18n/server";
import { boardDictionaries } from "@/smartboard/i18n";
import { SmartBoard } from "@/smartboard/board/SmartBoard";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: boardDictionaries[locale].title };
}

export default async function BoardPage() {
  const locale = await getLocale();
  return <SmartBoard locale={locale} />;
}
