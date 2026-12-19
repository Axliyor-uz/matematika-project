import type { CSSProperties } from "react";
import { moduleGlyphs, type ModuleKey } from "@/components/art/module-glyphs";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { Container, Eyebrow } from "./primitives";

/** One tile colour per module (tokens in globals.css). Ordered so that cards
 *  next to each other — across a row and down a column — never look alike. */
const tones: Record<ModuleKey, string> = {
  materials: "var(--color-mod-green)",
  bank: "var(--color-mod-sky)",
  proofs: "var(--color-mod-violet)",
  diagnostics: "var(--color-mod-coral)",
  lab: "var(--color-mod-teal)",
  assistant: "var(--color-mod-indigo)",
  adaptive: "var(--color-mod-pink)",
  generator: "var(--color-mod-cyan)",
  gamification: "var(--color-mod-gold)",
  monitoring: "var(--color-mod-blue)",
};

type Module = Dictionary["home"]["modules"]["items"][number];

function ModuleCard({ item, index }: { item: Module; index: number }) {
  const key = item.key as ModuleKey;
  const Glyph = moduleGlyphs[key] ?? moduleGlyphs.materials;
  const style = {
    "--tone": tones[key] ?? tones.materials,
    animationDelay: `${(index % 5) * 70}ms`,
  } as CSSProperties;

  return (
    <li
      className="group w-full animate-rise motion-reduce:animate-none sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-3.75rem)/4)] xl:w-[calc((100%-5rem)/5)]"
      style={style}
    >
      <article className="relative isolate flex h-full items-start gap-4 overflow-hidden rounded-3xl border border-line bg-surface p-5 text-left shadow-card sm:flex-col sm:items-center sm:gap-0 sm:rounded-[1.75rem] sm:px-5 sm:pt-9 sm:pb-8 sm:text-center transition-[translate,box-shadow,border-color] duration-300 ease-(--ease-out-quart) group-hover:-translate-y-1.5 group-hover:border-[color-mix(in_oklab,var(--tone)_35%,var(--color-line))] group-hover:shadow-card-hover motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
        {/* A wash of the tile's colour that rises from the top on hover */}
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(90%_55%_at_50%_0%,color-mix(in_oklab,var(--tone)_13%,transparent),transparent_75%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100 motion-reduce:transition-none"
        />

        <span
          aria-hidden="true"
          className="relative grid shrink-0 place-items-center"
        >
          {/* Halo that blooms around the tile */}
          <span className="absolute -inset-3 scale-75 rounded-[2.15rem] bg-[color-mix(in_oklab,var(--tone)_14%,transparent)] opacity-0 transition-[scale,opacity] duration-500 ease-(--ease-spring) group-hover:scale-100 group-hover:opacity-100 motion-reduce:transition-none" />
          <span className="tile-tone relative grid size-16 place-items-center rounded-[1.25rem] text-white sm:size-[5.5rem] sm:rounded-[1.65rem] transition-[rotate,scale] duration-500 ease-(--ease-spring) group-hover:-rotate-4 group-hover:scale-105 motion-reduce:transition-none">
            <Glyph className="size-10 sm:size-[3.35rem]" />
          </span>
        </span>

        <div className="min-w-0 pt-0.5 sm:pt-0">
          <h3 className="text-[1.0625rem] sm:mt-7 leading-snug font-semibold tracking-[-0.01em] text-balance text-ink">
            {item.title}
          </h3>
          <p className="mt-1.5 text-[14.5px] sm:mt-2.5 leading-relaxed text-pretty text-ink-3">
            {item.text}
          </p>
        </div>
      </article>
    </li>
  );
}

/** The platform's ten modules as a wall of cards: two rows of five on desktop,
 *  4 + 4 + 2 (centred) on laptops and tablets, a compact list on phones. */
export function ModulesSection({ t }: { t: Dictionary }) {
  const m = t.home.modules;

  return (
    <section
      aria-labelledby="modules-title"
      className="relative overflow-hidden border-y border-line bg-paper"
    >
      {/* Squared exercise-book paper fading in from the top */}
      <span
        aria-hidden="true"
        className="bg-plot pointer-events-none absolute inset-x-0 top-0 h-96 opacity-70 [mask-image:radial-gradient(55%_100%_at_50%_0%,black,transparent)]"
      />
      <Container className="relative py-20 lg:py-24">
        <div className="flex flex-col items-center text-center">
          <Eyebrow>{m.eyebrow}</Eyebrow>
          <h2
            id="modules-title"
            className="mt-4 text-title text-balance text-ink"
          >
            {m.title}
          </h2>
        </div>

        <ul className="mt-12 flex list-none flex-wrap justify-center gap-4 sm:gap-5">
          {m.items.map((item, i) => (
            <ModuleCard key={item.key} item={item} index={i} />
          ))}
        </ul>
      </Container>
    </section>
  );
}
