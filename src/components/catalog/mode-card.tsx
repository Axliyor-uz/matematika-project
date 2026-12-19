import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/cn";
import { SoonTag } from "@/components/home/primitives";

/**
 * A big choice card (textbook, workbook, games): drawing on a green plate,
 * then title, meta and a line. Without `href` it shows `soon` instead of the arrow.
 */
export function ModeCard({
  art,
  title,
  meta,
  text,
  href,
  soon,
  delay = 0,
}: {
  art: React.ReactNode;
  title: string;
  meta?: string;
  text: string;
  href?: string;
  soon: string;
  delay?: number;
}) {
  const body = (
    <>
      <div className="relative overflow-hidden rounded-[1.25rem] bg-art-plate">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(75%_65%_at_50%_0%,var(--color-art-paper),transparent_72%)] opacity-80" />
        <div className={cn("relative px-4 pt-6 pb-2 sm:px-6", !href && "opacity-60 grayscale-[0.4]")}>{art}</div>
      </div>
      <div className="flex flex-1 flex-col px-3 pt-5 pb-3">
        {meta && <p className="text-[13px] font-semibold text-brand">{meta}</p>}
        <div className="mt-1 flex min-h-11 items-center justify-between gap-4">
          <h2 className="text-[1.375rem] leading-tight font-semibold tracking-[-0.02em] text-ink">{title}</h2>
          {href ? (
            <span
              aria-hidden="true"
              className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-tint text-brand ring-1 ring-brand/10 transition-colors duration-300 group-hover:bg-brand group-hover:text-on-brand"
            >
              <ArrowRightIcon size={18} weight="bold" className="transition-transform duration-300 group-hover:translate-x-0.5" />
            </span>
          ) : (
            <SoonTag>{soon}</SoonTag>
          )}
        </div>
        <p className="mt-1.5 text-body text-pretty text-ink-2">{text}</p>
      </div>
    </>
  );

  const card = "group flex h-full flex-col rounded-[1.75rem] bg-surface p-2.5 shadow-card ring-1 ring-line";
  return (
    <li className="animate-rise motion-reduce:animate-none" style={{ animationDelay: `${delay}ms` }}>
      {href ? (
        <Link
          href={href}
          className={cn(
            card,
            "transition-[box-shadow,translate] duration-300 ease-(--ease-out-quart) hover:-translate-y-1 hover:shadow-card-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand motion-reduce:transition-none",
          )}
        >
          {body}
        </Link>
      ) : (
        <div className={card}>{body}</div>
      )}
    </li>
  );
}
