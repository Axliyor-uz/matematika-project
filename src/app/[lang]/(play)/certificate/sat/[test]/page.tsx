import type { Metadata } from "next";
import { Suspense } from "react";
import { SatRunPage } from "@/components/sat/run-page";
import { getDictionary, getLocale } from "@/i18n/server";
import { routes } from "@/lib/routes";

type Props = PageProps<"/[lang]/certificate/sat/[test]">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.teacher.sat.title };
}

/** The full-screen adaptive sitting. Params are URL data: read them inside Suspense. */
export default function SatTestPage({ params }: Props) {
  return (
    <Suspense fallback={<div aria-hidden="true" className="min-h-dvh bg-paper" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Props["params"] }) {
  const [locale, { test }] = await Promise.all([getLocale(), params]);
  const hub = routes.certificate(locale, "sat");
  return <SatRunPage testId={test} locale={locale} hubHref={hub} resultBase={`${hub}/result`} />;
}
