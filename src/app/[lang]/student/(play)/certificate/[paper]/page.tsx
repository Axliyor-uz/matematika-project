import type { Metadata } from "next";
import { Suspense } from "react";
import { allMilliyLabels } from "@/components/milliy/labels";
import { MilliyRunPage } from "@/components/milliy/run-page";
import { getDictionary, getLocale } from "@/i18n/server";
import { routes } from "@/lib/routes";

type Props = PageProps<"/[lang]/student/certificate/[paper]">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.teacher.milliy.title };
}

/** The full-screen sitting. Params are URL data: read them inside Suspense. */
export default function MilliyPaperPage({ params }: Props) {
  return (
    <Suspense fallback={<div aria-hidden="true" className="min-h-dvh bg-paper" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Props["params"] }) {
  const [locale, { paper }] = await Promise.all([getLocale(), params]);
  const hub = routes.area(locale, "student", "certificate");
  return <MilliyRunPage paperId={paper} labels={allMilliyLabels()} locale={locale} hubHref={hub} resultBase={`${hub}/result`} />;
}
