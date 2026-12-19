import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/cn";
import type { Art } from "./artwork";
import { IconSvg } from "./icon-svg";

const tile =
  "absolute top-1/2 left-1/2 grid aspect-square place-items-center bg-surface ring-1 ring-black/5 dark:ring-white/10 transition-transform duration-500 ease-(--ease-spring)";

/**
 * Big navigation card: icon tiles fanned out on a dotted panel, then a title,
 * a short line and an arrow. Without `href` the card is quiet and shows `soon`.
 * Server component, CSS-only motion.
 */
export function ArtCard({
  art,
  href,
  title,
  meta,
  description,
  index = 0,
  soon,
}: {
  art: Art;
  href?: string;
  title: string;
  meta?: string;
  description?: string;
  index?: number;
  /** Shown instead of the arrow when the card has no `href`. */
  soon?: string;
}) {
  // A plain <div>: an <article> inside a link would hide its text from the link's
  // accessible name (screen readers would announce an unnamed link).
  const body = (
    <div
      className={cn(
        "flex h-full flex-col gap-2 rounded-card bg-surface p-2 shadow-card ring-1 ring-line",
        "sm:flex-row md:flex-col",
        href &&
          "transition-[translate,box-shadow] duration-500 ease-(--ease-out-quart) group-hover:-translate-y-1 group-hover:shadow-card-hover",
      )}
    >
      {/* Artwork */}
      <div
        className={cn(
          "relative aspect-16/10 overflow-hidden rounded-[1.35rem] sm:w-[52%] sm:shrink-0 md:w-auto",
          art.bg,
          !href && "grayscale-[0.6]",
        )}
      >
        <span aria-hidden="true" className="bg-dots absolute inset-0" />
        <span
          className={cn(
            tile,
            "h-[34%] -translate-x-[150%] -translate-y-[34%] -rotate-12 rounded-[24%] shadow-[0_10px_24px_-10px_rgb(14_27_44/0.25)]",
            href && "group-hover:-translate-x-[165%] group-hover:-rotate-[16deg]",
          )}
        >
          <IconSvg icon={art.a} className="size-[60%]" />
        </span>
        <span
          className={cn(
            tile,
            "h-[34%] translate-x-[50%] -translate-y-[78%] rotate-12 rounded-[24%] shadow-[0_10px_24px_-10px_rgb(14_27_44/0.25)]",
            href && "group-hover:translate-x-[65%] group-hover:rotate-[16deg]",
          )}
        >
          <IconSvg icon={art.b} className="size-[60%]" />
        </span>
        <span
          className={cn(
            tile,
            "h-[56%] -translate-1/2 rounded-[26%] shadow-[0_24px_44px_-14px_rgb(14_27_44/0.3),0_2px_4px_rgb(14_27_44/0.06)]",
            href && "group-hover:-translate-y-[56%] group-hover:scale-105",
          )}
        >
          <IconSvg icon={art.main} className="size-[62%]" />
        </span>
      </div>

      {/* Text */}
      <div className="flex flex-1 items-end justify-between gap-4 p-3 pt-2 sm:p-5 md:p-4 md:pt-3">
        <div className="min-w-0">
          {meta && <p className="text-sm font-medium text-ink-3">{meta}</p>}
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-balance sm:text-2xl">{title}</h2>
          {description && <p className="mt-1.5 text-[15px] leading-snug text-pretty text-ink-2">{description}</p>}
        </div>
        {href ? (
          <span
            aria-hidden="true"
            className={cn(
              "grid size-11 shrink-0 place-items-center rounded-full bg-paper ring-1 ring-line transition-colors duration-300",
              "group-hover:text-white group-hover:ring-transparent group-focus-visible:text-white",
              art.accent,
            )}
          >
            <ArrowRightIcon
              size={18}
              weight="bold"
              className="transition-transform duration-300 ease-(--ease-spring) group-hover:translate-x-0.5"
            />
          </span>
        ) : (
          soon && <span className="shrink-0 pb-1 text-sm font-medium text-ink-3">{soon}</span>
        )}
      </div>
    </div>
  );

  return href ? (
    <Link
      href={href}
      className="group block h-full animate-rise rounded-card motion-reduce:animate-none"
      style={{ animationDelay: `${120 + index * 90}ms` }}
    >
      {body}
    </Link>
  ) : (
    <div className="h-full animate-rise motion-reduce:animate-none" style={{ animationDelay: `${120 + index * 90}ms` }}>
      {body}
    </div>
  );
}
