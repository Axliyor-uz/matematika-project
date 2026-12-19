import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import type { Band } from "@/content/education";
import { GradeIllustration } from "@/components/art/grade-illustrations";
import { SoonButton } from "@/components/teacher/soon-toast";
import { cn } from "@/lib/cn";
import { bandStyles } from "./band-styles";

/**
 * A grade as a horizontal card: an illustration panel (with the grade number),
 * the grade's name, its topic count and an arrow. Every grade looks the same;
 * without `href` the grade is not ready and pressing it shows the
 * "coming soon" notice instead.
 * The drawing lives in `GradeIllustration`; this component only lays it out.
 */
export function GradeCard({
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
  /** "26 mavzu"; left out when there is nothing to count yet. */
  meta?: string;
  href?: string;
  delay?: number;
}) {
  const s = bandStyles[band];

  const body = (
    <>
      <span
        className={cn(
          "relative grid h-[5.5rem] w-[7.25rem] shrink-0 place-items-center overflow-hidden rounded-xl px-2 pt-2 pb-1 transition-colors duration-300",
          s.soft,
        )}
      >
        <span
          className={cn(
            "absolute top-1.5 left-1.5 z-10 grid h-6 min-w-6 place-items-center rounded-lg px-1.5 text-[13px] leading-none font-bold tabular-nums",
            "bg-surface/90 shadow-[0_1px_2px_rgb(0_0_0/0.06)]",
            s.ink,
          )}
        >
          {n}
        </span>
        <span className="block size-full transition-transform duration-500 ease-(--ease-spring) group-hover:-translate-y-0.5 group-hover:scale-[1.04] motion-reduce:transition-none">
          <GradeIllustration grade={n} />
        </span>
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
          {label}
        </span>
        {meta && (
          <span className="mt-1 flex items-center gap-1.5 text-[13px] font-medium text-ink-2">
            <span
              aria-hidden="true"
              className={cn("size-1.5 rounded-full", s.bar)}
            />
            {meta}
          </span>
        )}
      </span>

      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-tint text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-on-brand"
      >
        <ArrowRightIcon
          size={16}
          weight="bold"
          className="transition-transform duration-300 group-hover:translate-x-0.5"
        />
      </span>
    </>
  );

  const frame = cn(
    "group flex h-full w-full items-center gap-4 rounded-2xl bg-surface p-2.5 pr-4 text-left shadow-card ring-1 ring-line",
    "transition-[translate,box-shadow] duration-300 ease-(--ease-out-quart) hover:-translate-y-0.5 hover:shadow-card-hover hover:ring-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none",
  );

  return (
    <li
      className="animate-rise motion-reduce:animate-none"
      style={{ animationDelay: `${delay}ms` }}
    >
      {href ? (
        <Link href={href} className={frame}>
          {body}
        </Link>
      ) : (
        <SoonButton name={label} className={frame}>
          {body}
        </SoonButton>
      )}
    </li>
  );
}
