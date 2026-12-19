import Link from "next/link";
import type { ComponentType, CSSProperties } from "react";
import { ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import type { GlyphProps } from "@/components/art/module-glyphs";
import { SoonButton } from "@/components/teacher/soon-toast";
import { cn } from "@/lib/cn";

/**
 * A card with a glossy colour tile and a drawn glyph: the homepage modules and
 * the teacher dashboard share it. `tone` is a CSS colour (a --color-mod-* token).
 * With `href` the card is a link; with `soon` (and no href) pressing it shows
 * the "coming soon" notice; with neither it is a plain card.
 * On phones it lays out as a row (tile left), from `sm` as a centred column.
 */
export function ToneCard({
  tone,
  glyph: Glyph,
  title,
  text,
  href,
  soon,
  delay = 0,
  className,
  heading: Heading = "h3",
}: {
  tone: string;
  glyph: ComponentType<GlyphProps>;
  title: string;
  text?: string;
  href?: string;
  /** Name for the "coming soon" notice. */
  soon?: string;
  delay?: number;
  className?: string;
  heading?: "h2" | "h3";
}) {
  const interactive = !!(href || soon);
  // A <button> may only hold phrasing content, so the title is a span there.
  const Title = !href && soon ? "span" : Heading;
  const style = {
    "--tone": tone,
    animationDelay: `${delay}ms`,
  } as CSSProperties;

  const card = cn(
    "relative isolate flex h-full w-full items-start gap-4 overflow-hidden rounded-3xl border border-line bg-surface p-5 text-left shadow-card",
    "sm:flex-col sm:items-center sm:gap-0 sm:rounded-[1.75rem] sm:px-5 sm:pt-9 sm:pb-8 sm:text-center",
    "transition-[translate,box-shadow,border-color] duration-300 ease-(--ease-out-quart) group-hover:-translate-y-1.5 group-hover:border-[color-mix(in_oklab,var(--tone)_35%,var(--color-line))] group-hover:shadow-card-hover motion-reduce:transition-none motion-reduce:group-hover:translate-y-0",
    interactive &&
      "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand",
  );

  const body = (
    <>
      {/* A wash of the tile's colour that rises from the top on hover */}
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(90%_55%_at_50%_0%,color-mix(in_oklab,var(--tone)_13%,transparent),transparent_75%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100 motion-reduce:transition-none"
      />
      {interactive && (
        <ArrowUpRightIcon
          aria-hidden="true"
          size={18}
          weight="bold"
          className="absolute top-5 right-5 hidden text-ink-4 transition-[color,translate] duration-300 ease-(--ease-spring) group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-(--tone) sm:block"
        />
      )}

      <span
        aria-hidden="true"
        className="relative grid shrink-0 place-items-center"
      >
        {/* Halo that blooms around the tile */}
        <span className="absolute -inset-3 scale-75 rounded-[2.15rem] bg-[color-mix(in_oklab,var(--tone)_14%,transparent)] opacity-0 transition-[scale,opacity] duration-500 ease-(--ease-spring) group-hover:scale-100 group-hover:opacity-100 motion-reduce:transition-none" />
        <span className="tile-tone relative grid size-16 place-items-center rounded-[1.25rem] text-white transition-[rotate,scale] duration-500 ease-(--ease-spring) group-hover:-rotate-4 group-hover:scale-105 motion-reduce:transition-none sm:size-[5.5rem] sm:rounded-[1.65rem]">
          <Glyph className="size-10 sm:size-[3.35rem]" />
        </span>
      </span>

      <span className="block min-w-0 self-center sm:self-auto">
        <Title className="block text-[1.0625rem] leading-snug font-semibold tracking-[-0.01em] text-balance text-ink sm:mt-7">
          {title}
        </Title>
        {text && (
          <span className="mt-1.5 block text-[14.5px] leading-relaxed text-pretty text-ink-3 sm:mt-2.5">
            {text}
          </span>
        )}
      </span>
    </>
  );

  return (
    <li
      className={cn("group animate-rise motion-reduce:animate-none", className)}
      style={style}
    >
      {href ? (
        <Link href={href} className={card}>
          {body}
        </Link>
      ) : soon ? (
        <SoonButton name={soon} className={card}>
          {body}
        </SoonButton>
      ) : (
        <article className={card}>{body}</article>
      )}
    </li>
  );
}
