import Image from "next/image";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { routes } from "@/lib/routes";
import students from "../../../public/hero/students.png";
import { Container, PrimaryButton, SecondaryButton } from "./primitives";

/**
 * Hero: the promise on the left; on the right two pupils (a transparent
 * cut-out) standing in a graph-paper panel, heads rising above its top edge,
 * feet on the section's bottom line. "Start learning" opens the school
 * catalogue; "Choose a grade" scrolls to the grade picker further down.
 */
export function HeroSection({ t, locale }: { t: Dictionary; locale: Locale }) {
  const hero = t.home.hero;
  const [before, accent, after] = hero.title;
  const [subject, grades] = hero.eyebrow.split(" · ");

  return (
    <section aria-labelledby="hero-title" className="border-b border-line">
      <Container className="grid items-end gap-12 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12 lg:pt-10 xl:gap-16">
        <div className="animate-rise self-center motion-reduce:animate-none lg:pb-20">
          <p className="inline-flex items-center gap-2.5 rounded-full bg-surface py-1.5 pr-3.5 pl-2 text-xs font-semibold tracking-[0.06em] text-ink-2 uppercase shadow-card ring-1 ring-line">
            <span className="rounded-full bg-brand-soft px-2 py-0.5 tracking-normal text-brand-ink normal-case">
              {grades}
            </span>
            {subject}
          </p>

          <h1
            id="hero-title"
            className="mt-7 text-[clamp(2.45rem,1.45rem+3.1vw,4rem)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance text-ink"
          >
            {before}
            <span className="text-brand underline decoration-gold decoration-[0.085em] underline-offset-[0.17em] [text-decoration-skip-ink:none]">
              {accent}
            </span>
            {after}
          </h1>

          <p className="mt-6 max-w-[32rem] text-lead text-pretty text-ink-2">{hero.text}</p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <PrimaryButton href={routes.school(locale)}>{hero.primary}</PrimaryButton>
            <SecondaryButton href="#paths">{hero.secondary}</SecondaryButton>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[26rem] animate-rise [animation-delay:120ms] motion-reduce:animate-none sm:max-w-[30rem] lg:max-w-[34rem]">
          {/* Graph-paper panel; open at the bottom so it rests on the section line. */}
          <div
            aria-hidden="true"
            className="absolute inset-x-[3%] top-[19%] bottom-0 overflow-hidden rounded-t-[2.25rem] border border-b-0 border-brand/12 bg-brand-tint dark:border-brand/18"
          >
            <div className="absolute inset-0 bg-plot [mask-image:linear-gradient(to_bottom,#000,transparent_85%)]" />
            <div className="absolute inset-x-0 top-0 h-2/3 bg-[radial-gradient(60%_70%_at_50%_0%,var(--color-brand-soft),transparent)]" />
          </div>
          <Image
            src={students}
            alt={hero.image}
            preload
            sizes="(min-width: 1024px) 34rem, (min-width: 640px) 30rem, 26rem"
            className="relative h-auto w-full"
          />
        </div>
      </Container>
    </section>
  );
}
