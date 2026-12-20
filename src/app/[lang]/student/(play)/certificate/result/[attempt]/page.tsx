import type { Metadata } from "next";
import { Suspense } from "react";
import { allMilliyLabels } from "@/components/milliy/labels";
import { MilliyResults } from "@/components/milliy/results";
import { getDictionary, getLocale } from "@/i18n/server";
import { routes } from "@/lib/routes";

type Props = PageProps<"/[lang]/student/certificate/result/[attempt]">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: `${t.teacher.milliy.title} · ${t.teacher.milliy.report.score}` };
}

/** The report of one finished sitting. */
export default function MilliyResultPage({ params }: Props) {
  return (
    <Suspense fallback={<div aria-hidden="true" className="min-h-dvh bg-paper" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Props["params"] }) {
  const [locale, { attempt }] = await Promise.all([getLocale(), params]);
  const hub = routes.area(locale, "student", "certificate");
  return <MilliyResults attemptId={attempt} labels={allMilliyLabels()} locale={locale} hubHref={hub} runBase={hub} />;
}
