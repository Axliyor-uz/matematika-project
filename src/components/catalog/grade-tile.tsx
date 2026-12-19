import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import type { Band } from "@/content/education";
import { cn } from "@/lib/cn";
import { bandStyles } from "./band-styles";

/**
 * One grade on the school page: a horizontal "ticket" (number block, name,
 * topic count, arrow). Without `href` it is a quiet dashed outline.
 */
export function GradeTile({
  n,
  label,
  band,
  meta,
  href,
  delay = 0,
}: {
  n: number;
  label: string;
  band: Band;
  meta: string;
  href?: string;
  delay?: number;
}) {
  const s = bandStyles[band];
  const body = (
    <>
      <span
        className={cn(
          "grid size-14 shrink-0 place-items-center rounded-xl text-[1.75rem] leading-none font-semibold tracking-[-0.04em] tabular-nums transition-transform duration-300 ease-(--ease-spring) sm:size-16 sm:text-[2rem]",
          href ? cn(s.soft, s.ink, "group-hover:scale-105") : "bg-sunken text-ink-4",
        )}
      >
        {n}
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn("block text-base font-semibold", href ? "text-ink" : "text-ink-3")}>{label}</span>
        <span className="mt-0.5 block text-[13px] font-medium text-ink-3">{meta}</span>
      </span>
      {href && (
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-tint text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-on-brand"
        >
          <ArrowRightIcon size={16} weight="bold" className="transition-transform duration-300 group-hover:translate-x-0.5" />
        </span>
      )}
    </>
  );

  return (
    <li className="animate-rise motion-reduce:animate-none" style={{ animationDelay: `${delay}ms` }}>
      {href ? (
        <Link
          href={href}
          className="group flex h-full items-center gap-4 rounded-2xl bg-surface p-3 pr-4 shadow-card ring-1 ring-line transition-[translate,box-shadow] duration-300 ease-(--ease-out-quart) hover:-translate-y-0.5 hover:shadow-card-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none"
        >
          {body}
        </Link>
      ) : (
        <div className="flex h-full items-center gap-4 rounded-2xl border border-dashed border-line-strong p-3 pr-4">{body}</div>
      )}
    </li>
  );
}
