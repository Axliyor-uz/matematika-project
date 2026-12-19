import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findTopic } from "@/content/topics";
import { getDictionary, getLocale } from "@/i18n/server";
import { LevelPage } from "@/components/catalog/level-page";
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
export default async function GamesPage({ params }: PageProps<"/[lang]/school/[grade]/[topic]/games">) {
  const [t, locale, { grade, slug, topic }] = await Promise.all([getDictionary(), getLocale(), readTopic(params)]);
  const base = `/${locale}/school/${grade}/${slug}`;

  return (
    <LevelPage back={{ href: base, label: (topic.subtitle ?? topic.title)[locale] }}>
      <h1 className="animate-rise text-[clamp(2rem,6vw,3rem)] leading-tight font-semibold tracking-[-0.035em] motion-reduce:animate-none">
        {t.play.title}
      </h1>
      <p className="mt-2 text-[15px] text-ink-2">{t.play.note}</p>

      <ul className="mt-6 grid gap-4 sm:mt-8 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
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
    </LevelPage>
  );
}
