import type { Metadata } from "next";
import { bandOf, gradeLabel } from "@/content/education";
import { getDictionary, getLocale } from "@/i18n/server";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { ArtCard } from "@/components/catalog/art-card";
import { gameArt } from "@/components/catalog/artwork";
import { bandStyles } from "@/components/catalog/band-styles";
import { PageHero } from "@/components/catalog/page-hero";
import { Container } from "@/components/home/primitives";
import { gameCatalog } from "@/games/catalog";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/routes";

const gamification = (t: Dictionary) => t.home.modules.items.find((m) => m.key === "gamification")!;
const fill = (template: string, n: number | string) => template.replace("{n}", String(n));

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: gamification(t).title };
}

/** Every game on the platform, grade by grade. A game played on one topic opens
 *  straight away; one played on several asks for the topic first. */
export default async function GamesPage() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  const g = gamification(t);
  const catalog = gameCatalog();

  return (
    <>
      <PageHero
        crumbs={[{ label: t.nav.home, href: routes.home(locale) }, { label: g.title }]}
        crumbsLabel={t.nav.breadcrumb}
        eyebrow={t.play.title}
        title={g.title}
        text={g.text}
      />

      <Container className="space-y-12 py-12 sm:py-14 lg:space-y-16 lg:py-16">
        {catalog.map(({ grade, games }, gi) => (
          <section key={grade} aria-labelledby={`games-${grade}`}>
            <div className="mb-5 flex items-baseline gap-3">
              <span aria-hidden="true" className={cn("h-[3px] w-5 self-center rounded-full", bandStyles[bandOf(grade)].bar)} />
              <h2 id={`games-${grade}`} className="text-[1.5rem] leading-tight font-semibold tracking-[-0.02em] text-ink">
                {gradeLabel(t.school.grade, grade)}
              </h2>
              <span className="text-sm font-medium text-ink-3">{fill(t.play.count, games.length)}</span>
            </div>
            <ul className="grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
              {games.map((game, i) => {
                const only = game.topics.length === 1 ? game.topics[0] : undefined;
                const href = only
                  ? `${routes.school(locale)}/${grade}/${only}/games/${game.id}`
                  : routes.games(locale, grade, game.name);
                return (
                  <li key={game.name}>
                    <ArtCard
                      art={gameArt[game.id]}
                      href={href}
                      title={t.play.games[game.name].title}
                      meta={fill(t.school.topics, game.topics.length)}
                      description={t.play.games[game.name].text}
                      index={gi * 2 + Math.min(i, 6)}
                    />
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </Container>
    </>
  );
}
