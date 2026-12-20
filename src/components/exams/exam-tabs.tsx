"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

export type ExamTab = { href: string; label: string };

/** Milliy sertifikat · SAT · IMO as a segmented control. The first tab is the
 *  default page; the others are active on their page and every page under it. */
export function ExamTabs({ tabs, label }: { tabs: ExamTab[]; label: string }) {
  const pathname = usePathname();
  const isActive = (href: string, i: number) =>
    i === 0
      ? pathname === href || !tabs.slice(1).some((t) => pathname.startsWith(t.href))
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav aria-label={label} className="inline-flex max-w-full overflow-x-auto rounded-full bg-sunken p-1 ring-1 ring-line">
      {tabs.map((tab, i) => {
        const active = isActive(tab.href, i);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-10 shrink-0 items-center rounded-full px-4 text-[14.5px] font-semibold whitespace-nowrap transition-colors sm:px-5",
              active ? "bg-surface text-ink shadow-card" : "text-ink-3 hover:text-ink",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
