import { CheckIcon } from "@phosphor-icons/react/ssr";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { Container, Marked, PrimaryButton, SecondaryButton } from "./primitives";
import { UnitCircle } from "./unit-circle";

const decimalSeparator: Record<Locale, string> = { uz: ",", ru: ",", en: "." };

export function HeroSection({ t, locale }: { t: Dictionary; locale: Locale }) {
  const hero = t.home.hero;

  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="bg-graph pointer-events-none absolute inset-0 -z-10" />

      <Container className="grid items-center gap-12 pt-12 pb-10 sm:pt-16 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:pt-20 lg:pb-16 xl:gap-20">
        <div className="animate-rise motion-reduce:animate-none">
          <p className="inline-flex items-center gap-2 rounded-full bg-brand-tint py-1.5 pr-3.5 pl-2.5 text-eyebrow text-brand-ink ring-1 ring-brand/15">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
            {hero.eyebrow}
          </p>

          <h1 id="hero-title" className="mt-6 max-w-[14ch] text-display text-balance text-ink">
            <Marked>{hero.title}</Marked>
          </h1>

          <p className="mt-6 max-w-[34rem] text-lead text-pretty text-ink-2">{hero.text}</p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <PrimaryButton href={`/${locale}/school`}>{hero.primary}</PrimaryButton>
            <SecondaryButton href="#paths">{hero.secondary}</SecondaryButton>
          </div>

          <ul className="mt-10 flex flex-col gap-x-6 gap-y-2.5 text-sm text-ink-2 sm:flex-row sm:flex-wrap">
            {hero.facts.map((fact) => (
              <li key={fact} className="flex items-center gap-2">
                <span className="grid size-5 place-items-center rounded-full bg-brand-soft text-brand-ink">
                  <CheckIcon size={11} weight="bold" />
                </span>
                {fact}
              </li>
            ))}
          </ul>
        </div>

        <div className="animate-rise [animation-delay:120ms] motion-reduce:animate-none">
          <UnitCircle decimal={decimalSeparator[locale]} labels={hero.figure} />
        </div>
      </Container>
    </section>
  );
}
