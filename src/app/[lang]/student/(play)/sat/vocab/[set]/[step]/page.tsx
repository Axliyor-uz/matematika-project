import type { Metadata } from "next";
import { setMetadata, stepParams, VocabStepView } from "@/components/sat/vocab/set-view";
import { getLocale } from "@/i18n/server";
import { routes } from "@/lib/routes";

type Props = PageProps<"/[lang]/student/sat/vocab/[set]/[step]">;

export const generateStaticParams = stepParams;

export function generateMetadata({ params }: Props): Promise<Metadata> {
  return setMetadata(params);
}

/** The passage ("read") or the quiz ("quiz") of a set of the SAT words. */
export default async function Page({ params }: Props) {
  const locale = await getLocale();
  return <VocabStepView params={params} base={`${routes.area(locale, "student", "sat")}/vocab`} />;
}
