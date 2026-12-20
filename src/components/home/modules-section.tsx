import { moduleGlyphs, type ModuleKey } from "@/components/art/module-glyphs";
import { ToneCard } from "@/components/catalog/tone-card";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { routes } from "@/lib/routes";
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

/** Modules that already have a page; the rest are plain cards. */
const links: Partial<Record<ModuleKey, (locale: Locale) => string>> = {
  materials: routes.materials,
  proofs: (locale) => routes.area(locale, "student", "practice"),
  diagnostics: (locale) => routes.certificate(locale),
  gamification: (locale) => routes.games(locale),
};

/** The platform's ten modules as a wall of cards: two rows of five on desktop,
 *  4 + 4 + 2 (centred) on laptops and tablets, a compact list on phones. */
export function ModulesSection({ t, locale }: { t: Dictionary; locale: Locale }) {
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
          {m.items.map((item, i) => {
            const key = item.key as ModuleKey;
            return (
              <ToneCard
                key={key}
                tone={tones[key]}
                glyph={moduleGlyphs[key]}
                title={item.title}
                text={item.text}
                href={links[key]?.(locale)}
                delay={(i % 5) * 70}
                className="w-full sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-3.75rem)/4)] xl:w-[calc((100%-5rem)/5)]"
              />
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
