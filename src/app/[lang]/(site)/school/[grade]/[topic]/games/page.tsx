import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { gradeLabel } from "@/content/education";
import { findTopic } from "@/content/topics";
import { getDictionary, getLocale } from "@/i18n/server";
import { PageHero, PageSkeleton } from "@/components/catalog/page-hero";
import { Container } from "@/components/home/primitives";
import { routes } from "@/lib/routes";
import { ArtCard } from "@/components/catalog/art-card";
import { gameArt } from "@/components/catalog/artwork";
import { gameName, gamesFor, hasGames } from "@/games";
import { topicsWithContent } from "@/lessons";

export async function generateStaticParams() {
  return topicsWithContent()
    .filter(({ grade, slug }) => hasGames(grade, slug))
    .map(({ grade, slug }) => ({ grade: String(grade), topic: slug }));
}

async function readTopic(params: PageProps<"/[lang]/school/[grade]/[topic]/games">["params"]) {
  const { grade: g, topic: slug } = await params;
  const grade = Number(g);
  const topic = findTopic(grade, slug);
  if (!topic || !hasGames(grade, slug)) notFound();
  return { grade, slug, topic };
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/school/[grade]/[topic]/games">): Promise<Metadata> {
  const [t, locale, { topic }] = await Promise.all([getDictionary(), getLocale(), readTopic(params)]);
  return { title: `${t.play.title} · ${(topic.subtitle ?? topic.title)[locale]}` };
}

/** The topic's games; each card opens a full-screen game. */
export default function GamesPage({ params }: PageProps<"/[lang]/school/[grade]/[topic]/games">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <GamesContent params={params} />
    </Suspense>
  );
}

async function GamesContent({ params }: { params: PageProps<"/[lang]/school/[grade]/[topic]/games">["params"] }) {
  const [t, locale, { grade, slug, topic }] = await Promise.all([getDictionary(), getLocale(), readTopic(params)]);
  const base = `${routes.school(locale)}/${grade}/${slug}`;
  const title = (topic.subtitle ?? topic.title)[locale];

  return (
    <>
      <PageHero
        crumbs={[
          { label: t.levels.school.title, href: routes.school(locale) },
          { label: gradeLabel(t.school.grade, grade), href: `${routes.school(locale)}/${grade}` },
          { label: title, href: base },
          { label: t.play.title },
        ]}
        crumbsLabel={t.nav.breadcrumb}
        eyebrow={title}
        title={t.play.title}
        text={t.play.note}
      />
      <Container className="py-12 sm:py-14 lg:py-16">
        <ul className="grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
          {gamesFor(grade, slug).map((id, i) => (
            <li key={id}>
              <ArtCard
                art={gameArt[id]}
                href={`${base}/games/${id}`}
                title={t.play.games[gameName(grade, slug, id)].title}
                description={t.play.games[gameName(grade, slug, id)].text}
                index={i}
              />
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
