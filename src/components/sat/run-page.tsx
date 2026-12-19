"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { sampleTests } from "@/content/sat/engine";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { testTitle } from "./meta";
import { pillButton } from "./modal";
import { SatRunner } from "./runner";
import { customTests, useStore } from "./store";

const noop = () => () => {};

/** Finds the test (a sample, or one the teacher saved in this browser) and opens it. */
export function SatRunPage({
  testId,
  locale,
  hubHref,
  resultBase,
}: {
  testId: string;
  locale: Locale;
  hubHref: string;
  resultBase: string;
}) {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const mine = useStore(customTests);
  const test = sampleTests.find((t) => t.id === testId) ?? mine.find((t) => t.id === testId);

  if (!test) {
    if (!mounted) return <div className="min-h-dvh bg-paper" />;
    return (
      <div className="grid min-h-dvh place-items-center bg-paper p-6 text-center">
        <div>
          <h1 className="text-xl font-semibold text-ink">Test not found</h1>
          <p className="mt-2 text-ink-2">Tests you build are kept in the browser where they were made.</p>
          <Link href={hubHref} className={cn(pillButton.dark, "mt-6")}>Back to SAT</Link>
        </div>
      </div>
    );
  }
  return <SatRunner test={test} title={testTitle(test, locale)} hubHref={hubHref} resultBase={resultBase} />;
}
