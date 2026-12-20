import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/routes";
import { KindergartenArt } from "@/components/art/kindergarten-art";
import { SchoolArt } from "@/components/art/school-art";
import { UniversityArt } from "@/components/art/university-art";
import { Container, SectionHeader, SoonTag } from "./primitives";

type LevelKey = keyof Dictionary["home"]["levels"]["items"];

type LevelCardProps = {
  title: string;
  text: string;
  art: React.ReactNode;
  /** Missing while the section has no page: the card is shown but is not a link. */
  href?: string;
  soon: string;
};

function LevelCard({ title, text, art, href, soon }: LevelCardProps) {
  const body = (
    <>
      <div className="relative overflow-hidden rounded-[1.25rem] bg-art-plate sm:max-lg:w-[46%] sm:max-lg:shrink-0">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(75%_65%_at_50%_0%,var(--color-art-paper),transparent_72%)] opacity-80"
        />
        <div className="relative px-3 pt-6 pb-2 sm:px-5">{art}</div>
      </div>

      <div className="flex flex-1 flex-col px-3 pt-5 pb-3 sm:max-lg:justify-center sm:max-lg:px-7">
        <div className="flex min-h-11 items-center justify-between gap-4">
          <h3 className="text-[1.5rem] leading-tight font-semibold tracking-[-0.025em] text-ink">{title}</h3>
          {href ? (
            <span
              aria-hidden="true"
              className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-tint text-brand ring-1 ring-brand/10 transition-colors duration-300 group-hover:bg-brand group-hover:text-on-brand"
            >
              <ArrowRightIcon
                size={18}
                weight="bold"
                className="transition-transform duration-300 ease-(--ease-spring) group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </span>
          ) : (
            <SoonTag>{soon}</SoonTag>
          )}
        </div>
        <p className="mt-2 max-w-sm text-body text-pretty text-ink-2">{text}</p>
      </div>
    </>
  );

  const card = "group flex h-full flex-col rounded-[1.75rem] bg-surface p-2.5 shadow-card ring-1 ring-line sm:max-lg:flex-row";

  return href ? (
    <Link
      href={href}
      className={cn(
        card,
        "transition-[box-shadow,translate] duration-300 ease-(--ease-out-quart) hover:-translate-y-1 hover:shadow-card-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand motion-reduce:transition-none motion-reduce:hover:translate-y-0",
      )}
    >
      {body}
    </Link>
  ) : (
    <div className={card}>{body}</div>
  );
}

/** The three level cards (kindergarten, school, university): the home page and the materials page share them. */
export function LevelCards({ t, locale, className }: { t: Dictionary; locale: Locale; className?: string }) {
  const l = t.home.levels;
  const levels: { key: LevelKey; art: React.ReactNode; href?: string }[] = [
    { key: "kindergarten", art: <KindergartenArt /> },
    { key: "school", art: <SchoolArt />, href: routes.school(locale) },
    { key: "university", art: <UniversityArt />, href: routes.university(locale) },
  ];

  return (
    <ol className={cn("grid gap-5 lg:grid-cols-3 lg:gap-6", className)}>
      {levels.map((level) => (
        <li key={level.key}>
          <LevelCard
            title={l.items[level.key].title}
            text={l.items[level.key].text}
            art={level.art}
            href={level.href}
            soon={t.nav.soon}
          />
        </li>
      ))}
    </ol>
  );
}

/** Kindergarten → school → university: the whole journey, one card each. */
export function LevelsSection({ t, locale }: { t: Dictionary; locale: Locale }) {
  const l = t.home.levels;

  return (
    // id="paths": footer links to stages without a page land here.
    <section id="paths" aria-labelledby="levels-title" className="py-20 lg:py-28">
      <Container>
        <SectionHeader id="levels-title" eyebrow={l.eyebrow} title={l.title} text={l.text} />
        <LevelCards t={t} locale={locale} className="mt-12 lg:mt-14" />
      </Container>
    </section>
  );
}
