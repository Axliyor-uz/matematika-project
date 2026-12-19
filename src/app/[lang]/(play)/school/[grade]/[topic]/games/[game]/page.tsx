import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { findTopic } from "@/content/topics";
import { getDictionary, getLocale } from "@/i18n/server";
import { GamePlayer } from "@/components/games/game-player";
import { gameName, gamesFor, hasGames, isGameId } from "@/games";
import { topicsWithContent } from "@/lessons";

export async function generateStaticParams() {
  return topicsWithContent()
    .filter(({ grade, slug }) => hasGames(grade, slug))
    .flatMap(({ grade, slug }) => gamesFor(grade, slug).map((game) => ({ grade: String(grade), topic: slug, game })));
}

async function readGame(params: PageProps<"/[lang]/school/[grade]/[topic]/games/[game]">["params"]) {
  const { grade: g, topic: slug, game } = await params;
  const grade = Number(g);
  const topic = findTopic(grade, slug);
  if (!topic || !hasGames(grade, slug) || !isGameId(game) || !gamesFor(grade, slug).includes(game)) notFound();
  return { grade, slug, topic, game };
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/school/[grade]/[topic]/games/[game]">): Promise<Metadata> {
  const [t, locale, { grade, slug, topic, game }] = await Promise.all([getDictionary(), getLocale(), readGame(params)]);
  return { title: `${t.play.games[gameName(grade, slug, game)].title} · ${(topic.subtitle ?? topic.title)[locale]}` };
}

/** Params are URL data: read them inside Suspense so navigation stays instant. */
export default function GamePage({ params }: PageProps<"/[lang]/school/[grade]/[topic]/games/[game]">) {
  return (
    <Suspense fallback={<div aria-hidden="true" className="min-h-dvh bg-paper" />}>
      <GamePageContent params={params} />
    </Suspense>
  );
}

async function GamePageContent({ params }: { params: PageProps<"/[lang]/school/[grade]/[topic]/games/[game]">["params"] }) {
  const [t, locale, { grade, slug, topic, game }] = await Promise.all([getDictionary(), getLocale(), readGame(params)]);
  return (
    <GamePlayer
      key={`${slug}/${game}`}
      game={game}
      grade={grade}
      slug={slug}
      topic={(topic.subtitle ?? topic.title)[locale]}
      locale={locale}
      backHref={`/${locale}/school/${grade}/${slug}/games`}
      labels={t.lesson}
      play={t.play}
    />
  );
}
