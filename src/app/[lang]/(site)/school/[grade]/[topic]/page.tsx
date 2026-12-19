import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { gradeLabel } from "@/content/education";
import { findTopic } from "@/content/topics";
import { workbookFor } from "@/content/workbook";
import { getDictionary, getLocale } from "@/i18n/server";
import { LevelPage } from "@/components/catalog/level-page";
import { ArtCard } from "@/components/catalog/art-card";
import { topicHubArt } from "@/components/catalog/artwork";
import { hasTopic, lessonFor, topicsWithContent, workbookPlayerFor } from "@/lessons";
import { gamesFor, hasGames } from "@/games";

export async function generateStaticParams() {
  return topicsWithContent().map(({ grade, slug }) => ({ grade: String(grade), topic: slug }));
}

async function readTopic(params: PageProps<"/[lang]/school/[grade]/[topic]">["params"]) {
  const { grade: g, topic: slug } = await params;
  const grade = Number(g);
  const topic = findTopic(grade, slug);
  if (!topic || !hasTopic(grade, slug)) notFound();
  return { grade, slug, topic };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/school/[grade]/[topic]">): Promise<Metadata> {
  const [locale, { topic }] = await Promise.all([getLocale(), readTopic(params)]);
  return { title: (topic.subtitle ?? topic.title)[locale] };
}

const fill = (template: string, n: number | string) => template.replace("{n}", String(n));

/** Topic hub: textbook lesson · workbook · games. */
export default async function TopicHubPage({ params }: PageProps<"/[lang]/school/[grade]/[topic]">) {
  const [t, locale, { grade, slug, topic }] = await Promise.all([getDictionary(), getLocale(), readTopic(params)]);
  const base = `/${locale}/school/${grade}/${slug}`;
  const exercises = workbookFor(grade, slug)?.length ?? 0;
  const lesson = !!lessonFor(grade, slug);
  const workbookReady = !!workbookPlayerFor(grade, slug);

  return (
    <LevelPage back={{ href: `/${locale}/school/${grade}`, label: gradeLabel(t.school.grade, grade) }}>
      <div className="mb-6 animate-rise motion-reduce:animate-none sm:mb-8">
        {topic.subtitle && (
          <span className="inline-block rounded-full bg-book-pink px-3 py-1 text-sm font-semibold text-book-pink-ink">
            {topic.title[locale]}
          </span>
        )}
        <h1 className="mt-2 text-[clamp(1.9rem,5.5vw,3rem)] leading-tight font-semibold tracking-[-0.035em] text-balance">
          {(topic.subtitle ?? topic.title)[locale]}
        </h1>
      </div>

      <ul className="grid gap-4 sm:gap-5 md:grid-cols-3">
        <li>
          <ArtCard
            art={topicHubArt.book}
            href={lesson ? `${base}/book` : undefined}
            title={t.school.book}
            meta={`${t.school.book} · ${fill(t.school.pageN, topic.page)}`}
            description={t.school.bookText}
            soon={t.school.soon}
            index={0}
          />
        </li>
        <li>
          <ArtCard
            art={topicHubArt.workbook}
            href={workbookReady ? `${base}/workbook` : undefined}
            title={t.school.workbook}
            meta={exercises ? fill(t.school.exercises, exercises) : undefined}
            description={t.school.workbookText}
            soon={t.school.soon}
            index={1}
          />
        </li>
        <li>
          <ArtCard
            art={topicHubArt.games}
            href={hasGames(grade, slug) ? `${base}/games` : undefined}
            title={t.school.games}
            meta={hasGames(grade, slug) ? fill(t.play.count, gamesFor(grade, slug).length) : undefined}
            description={t.school.gamesText}
            soon={t.school.soon}
            index={2}
          />
        </li>
      </ul>
    </LevelPage>
  );
}
