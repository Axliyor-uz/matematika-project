import type { Metadata } from "next";
import { setMetadata, setParams, VocabSetView } from "@/components/sat/vocab/set-view";
import { getLocale } from "@/i18n/server";
import { routes } from "@/lib/routes";

type Props = PageProps<"/[lang]/teacher/sat/vocab/[set]">;

export const generateStaticParams = setParams;

export function generateMetadata({ params }: Props): Promise<Metadata> {
  return setMetadata(params);
}

/** One set of the SAT words: its three steps and its words. */
export default async function Page({ params }: Props) {
  const locale = await getLocale();
  return <VocabSetView params={params} base={`${routes.teacher(locale, "sat")}/vocab`} />;
}
