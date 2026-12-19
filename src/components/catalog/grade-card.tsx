import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import { bandOf } from "@/content/education";
import { cn } from "@/lib/cn";
import { bandStyles } from "./band-styles";

/**
 * School-page card for one grade — a clean, catalogue-style card. With `href`
 * (the grade has content) the whole card is a link with an "Open" button;
 * without it the card is quiet and says "Coming soon".
 */
export function GradeCard({
  grade,
  label,
  href,
  labels,
  wide = false,
}: {
  grade: number;
  label: string;
  href?: string;
  labels: { open: string; soon: string };
  wide?: boolean;
}) {
  const s = bandStyles[bandOf(grade)];

  return (
    <li
      className={cn(
        "group relative flex aspect-square flex-col overflow-hidden rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line sm:aspect-5/4 sm:p-5",
        href && "transition-[translate,box-shadow] duration-500 ease-(--ease-out-quart) hover:-translate-y-1 hover:shadow-card-hover",
        wide && "max-sm:col-span-2 max-sm:aspect-[2.2/1]",
      )}
    >
      {/* Grade band colour */}
      <span aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-1.5", s.bar)} />

      <span className="text-sm font-medium text-ink-2">{label}</span>

      <span className="mt-auto flex items-end justify-between gap-2">
        <span
          className={cn(
            "text-[3.5rem] leading-[0.8] font-semibold tracking-[-0.05em] tabular-nums sm:text-[4.5rem]",
            href ? s.ink : "text-ink/20",
          )}
        >
          {grade}
        </span>

        {href ? (
          <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-3.5 text-sm font-semibold text-paper transition-[gap] duration-300 group-hover:gap-2.5">
            {labels.open}
            <ArrowRightIcon size={14} weight="bold" />
          </span>
        ) : (
          <span className="pb-1 text-xs font-medium text-ink-3">{labels.soon}</span>
        )}
      </span>

      {/* Stretched link: the whole card is clickable */}
      {href && <Link href={href} aria-label={label} className="absolute inset-0 rounded-3xl" />}
    </li>
  );
}
