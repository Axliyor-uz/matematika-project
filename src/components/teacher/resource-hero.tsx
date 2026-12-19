import type { ComponentType, CSSProperties } from "react";
import type { GlyphProps } from "@/components/art/module-glyphs";

/**
 * Header for a teacher resource page: a large colour tile with the section's
 * glyph, the title and one line about it. The same glyph, very faint and large,
 * fills the right side. `tone` is a --color-mod-* token.
 */
export function ResourceHero({
  tone,
  glyph: Glyph,
  title,
  text,
}: {
  tone: string;
  glyph: ComponentType<GlyphProps>;
  title: string;
  text: string;
}) {
  return (
    <section
      style={{ "--tone": tone } as CSSProperties}
      className="group relative isolate overflow-hidden rounded-[1.75rem] bg-[linear-gradient(135deg,color-mix(in_oklab,var(--tone)_12%,var(--color-surface)),var(--color-surface)_65%)] ring-1 ring-line"
    >
      <span
        aria-hidden="true"
        className="bg-plot absolute inset-0 -z-10 opacity-60 [mask-image:linear-gradient(100deg,transparent_30%,black)]"
      />
      <span
        aria-hidden="true"
        className="absolute -top-24 -right-20 -z-10 size-80 rounded-full bg-[color-mix(in_oklab,var(--tone)_16%,transparent)] blur-3xl"
      />
      <Glyph className="pointer-events-none absolute -right-6 -bottom-10 -z-10 hidden size-72 text-(--tone) opacity-[0.09] sm:block" />

      <div className="flex animate-rise flex-col gap-6 p-6 motion-reduce:animate-none sm:flex-row sm:items-center sm:gap-8 sm:p-10 lg:p-12">
        <span
          aria-hidden="true"
          className="tile-tone grid size-20 shrink-0 place-items-center rounded-[1.6rem] text-white sm:size-28 sm:rounded-[2rem]"
        >
          <Glyph className="size-12 sm:size-16" />
        </span>
        <div className="min-w-0">
          <h1 className="text-[clamp(1.9rem,1.4rem+1.8vw,2.85rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance text-ink">
            {title}
          </h1>
          <p className="mt-2.5 max-w-xl text-base leading-relaxed text-pretty text-ink-2 sm:text-[1.0625rem]">
            {text}
          </p>
        </div>
      </div>
    </section>
  );
}
