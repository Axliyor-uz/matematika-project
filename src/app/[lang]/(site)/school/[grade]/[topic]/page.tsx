import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { gradeLabel } from "@/content/education";
import { findTopic, gradeTopics } from "@/content/topics";
import { workbookFor } from "@/content/workbook";
import { getDictionary, getLocale } from "@/i18n/server";
import { BookArt, GamesArt, WorkbookArt } from "@/components/art/mode-art";
import { ModeCard } from "@/components/catalog/mode-card";
import { PageHero, PageSkeleton } from "@/components/catalog/page-hero";
import { Container } from "@/components/home/primitives";
import { gamesFor } from "@/games";
import { hasTopic, topicMaterials, topicsWithContent } from "@/lessons";
import { routes } from "@/lib/routes";

type Params = PageProps<"/[lang]/school/[grade]/[topic]">["params"];

export async function generateStaticParams() {
  return topicsWithContent().map(({ grade, slug }) => ({ grade: String(grade), topic: slug }));
}

async function readTopic(params: Params) {
  const { grade: g, topic: slug } = await params;
  const grade = Number(g);
  const topic = findTopic(grade, slug);
  if (!topic || !hasTopic(grade, slug)) notFound();
  const chapter = gradeTopics[grade]?.find((c) => c.lessons.includes(topic));
  return { grade, slug, topic, chapter };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/school/[grade]/[topic]">): Promise<Metadata> {
  const [locale, { topic }] = await Promise.all([getLocale(), readTopic(params)]);
  return { title: (topic.subtitle ?? topic.title)[locale] };
}

const fill = (template: string, n: number | string) => template.replace("{n}", String(n));

/** Topic hub: textbook lesson · workbook · games. */
export default function TopicHubPage({ params }: PageProps<"/[lang]/school/[grade]/[topic]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TopicContent params={params} />
    </Suspense>
  );
}

async function TopicContent({ params }: { params: Params }) {
  const [t, locale, { grade, slug, topic, chapter }] = await Promise.all([getDictionary(), getLocale(), readTopic(params)]);
  const base = `${routes.school(locale)}/${grade}/${slug}`;
  const has = topicMaterials(grade, slug);
  const exercises = workbookFor(grade, slug)?.length ?? 0;
  const title = (topic.subtitle ?? topic.title)[locale];

  return (
    <>
      <PageHero
        crumbs={[
          { label: t.nav.home, href: routes.home(locale) },
          { label: t.levels.school.title, href: routes.school(locale) },
          { label: gradeLabel(t.school.grade, grade), href: `${routes.school(locale)}/${grade}` },
          { label: title },
        ]}
        crumbsLabel={t.nav.breadcrumb}
        eyebrow={[gradeLabel(t.school.grade, grade), chapter?.title[locale]].filter(Boolean).join(" · ")}
        title={title}
        text={t.school.hubText}
      />

      <Container className="py-12 sm:py-14 lg:py-16">
        <ul className="grid gap-5 md:grid-cols-3 lg:gap-6">
          <ModeCard
            art={<BookArt />}
            title={t.school.book}
            meta={fill(t.school.pageN, topic.page)}
            text={t.school.bookText}
            href={has.book ? `${base}/book` : undefined}
            soon={t.school.soon}
          />
          <ModeCard
            art={<WorkbookArt />}
            title={t.school.workbook}
            meta={exercises ? fill(t.school.exercises, exercises) : undefined}
            text={t.school.workbookText}
            href={has.workbook ? `${base}/workbook` : undefined}
            soon={t.school.soon}
            delay={80}
          />
          <ModeCard
            art={<GamesArt />}
            title={t.school.games}
            meta={has.games ? fill(t.play.count, gamesFor(grade, slug).length) : undefined}
            text={t.school.gamesText}
            href={has.games ? `${base}/games` : undefined}
            soon={t.school.soon}
            delay={160}
          />
        </ul>
      </Container>
    </>
  );
}
