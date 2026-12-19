import Image from "next/image";
import { CursorClickIcon, PencilRulerIcon, PuzzlePieceIcon } from "@phosphor-icons/react/ssr";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { routes } from "@/lib/routes";
import students from "../../../public/hero/students.png";
import { Container, PrimaryButton } from "./primitives";

/** One icon per entry of `hero.features`, in the same order. */
const featureIcons = [CursorClickIcon, PuzzlePieceIcon, PencilRulerIcon];

/** Staggered entrance; switched off for people who prefer reduced motion. */
const rise = "animate-rise motion-reduce:animate-none";

export function HeroSection({ t, locale }: { t: Dictionary; locale: Locale }) {
  const hero = t.home.hero;
  const [before, accent, after] = hero.title;

  return (
    <section aria-labelledby="hero-title" className="border-b border-line">
      <Container className="grid items-end gap-12 pt-12 sm:pt-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10 lg:pt-10 xl:gap-16">
        <div className="self-center lg:pb-14">
          <h1
            id="hero-title"
            className={`${rise} text-[clamp(2rem,0.6rem+7vw,2.4rem)] sm:text-[clamp(2.4rem,1.3rem+3.7vw,4.6rem)] leading-[1.06] font-semibold tracking-[-0.045em] text-balance text-ink`}
          >
            {/* Three fixed lines at every width: before / accent / after. */}
            {before}
            <br />
            <span className="relative inline-block whitespace-nowrap text-brand">
              {accent}
              <svg
                aria-hidden="true"
                viewBox="0 0 300 14"
                preserveAspectRatio="none"
                className="pointer-events-none absolute -bottom-[0.1em] left-[-0.02em] h-[0.22em] w-[calc(100%+0.04em)] animate-reveal overflow-visible text-gold [animation-delay:450ms] motion-reduce:animate-none"
              >
                <path
                  d="M3 10.5C58 5 132 2.5 297 5.5"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  className="[stroke-width:0.075em]"
                />
              </svg>
            </span>
            <br />
            {after}
          </h1>

          <p className={`${rise} mt-7 max-w-[31rem] text-lead text-pretty text-ink-2 [animation-delay:80ms]`}>
            {hero.text}
          </p>

          <div className={`${rise} mt-9 [animation-delay:160ms]`}>
            <PrimaryButton href={routes.signup(locale)} className="w-full sm:w-auto">
              {hero.primary}
            </PrimaryButton>
          </div>

          <ul className={`${rise} mt-12 flex max-w-[34rem] flex-col gap-3 border-t border-line pt-6 [animation-delay:240ms] xl:flex-row xl:gap-7`}>
            {hero.features.map((feature, i) => {
              const Icon = featureIcons[i];
              return (
                <li key={feature} className="flex items-center gap-2 text-[15px] font-medium text-ink-2">
                  <Icon aria-hidden="true" size={20} weight="duotone" className="shrink-0 text-brand" />
                  {feature}
                </li>
              );
            })}
          </ul>
        </div>

        <div className={`${rise} mx-auto w-full max-w-[26rem] [animation-delay:120ms] sm:max-w-[30rem] lg:max-w-[34rem]`}>
          <Image
            src={students}
            alt={hero.image}
            preload
            sizes="(min-width: 1024px) 34rem, (min-width: 640px) 30rem, 26rem"
            className="h-auto w-full"
          />
        </div>
      </Container>
    </section>
  );
}
