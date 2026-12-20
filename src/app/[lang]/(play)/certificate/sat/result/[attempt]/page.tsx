import type { Metadata } from "next";
import { Suspense } from "react";
import { SatResults } from "@/components/sat/results";
import { getDictionary, getLocale } from "@/i18n/server";
import { routes } from "@/lib/routes";

type Props = PageProps<"/[lang]/certificate/sat/result/[attempt]">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: `${t.teacher.sat.title} · ${t.teacher.sat.attempts.view}` };
}

/** The score report of one finished sitting. */
export default function SatResultPage({ params }: Props) {
  return (
    <Suspense fallback={<div aria-hidden="true" className="min-h-dvh bg-paper" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Props["params"] }) {
  const [locale, { attempt }] = await Promise.all([getLocale(), params]);
  const hub = routes.certificate(locale, "sat");
  return <SatResults attemptId={attempt} hubHref={hub} runBase={hub} />;
}
