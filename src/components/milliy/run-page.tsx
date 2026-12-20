"use client";

import Link from "next/link";
import { milliyPaper } from "@/content/milliy/engine";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { pillButton } from "@/components/sat/modal";
import type { AllLabels } from "./meta";
import { MilliyRunner } from "./runner";
import { useMilliyLang } from "./store";

/** Finds the paper in milliy-math.json and opens it. */
export function MilliyRunPage({
  paperId,
  labels,
  locale,
  hubHref,
  resultBase,
}: {
  paperId: string;
  labels: AllLabels;
  locale: Locale;
  hubHref: string;
  resultBase: string;
}) {
  const paper = milliyPaper(paperId);
  const L = labels[useMilliyLang(locale)];
  if (!paper) {
    return (
      <div className="grid min-h-dvh place-items-center bg-paper p-6 text-center">
        <div>
          <h1 className="text-xl font-semibold text-ink">{L.run.notFound}</h1>
          <Link href={hubHref} className={cn(pillButton.dark, "mt-6")}>{L.run.toHub}</Link>
        </div>
      </div>
    );
  }
  return <MilliyRunner paper={paper} labels={labels} locale={locale} hubHref={hubHref} resultBase={resultBase} />;
}
