import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { bandOf, gradeLabel } from "@/content/education";
import { findTopic, gradeTopics } from "@/content/topics";
import { workbookFor } from "@/content/workbook";
import { getDictionary, getLocale } from "@/i18n/server";
import { BookArt, GamesArt, TestArt, VideoArt, WorkbookArt } from "@/components/art/mode-art";
import { PageHero, PageSkeleton } from "@/components/catalog/page-hero";
import { Container } from "@/components/home/primitives";
import { MaterialCard } from "@/components/teacher/band-hero";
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

/** Topic hub: the five lesson steps — textbook · video · workbook · games · test. */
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
  const games = has.games ? gamesFor(grade, slug).length : 0;

  const steps = [
    {
      key: "book",
      art: <BookArt />,
      title: t.school.book,
      meta: fill(t.school.pageN, topic.page),
      text: t.school.bookText,
      href: has.book ? `${base}/book` : undefined,
    },
    {
      key: "video",
      art: <VideoArt />,
      title: t.school.video,
      meta: undefined,
      text: t.school.videoText,
      href: has.video ? `${base}/video` : undefined,
    },
    {
      key: "workbook",
      art: <WorkbookArt />,
      title: t.school.workbook,
      meta: exercises ? fill(t.school.exercises, exercises) : undefined,
      text: t.school.workbookText,
      href: has.workbook ? `${base}/workbook` : undefined,
    },
    {
      key: "games",
      art: <GamesArt />,
      title: t.school.games,
      meta: games ? fill(t.play.count, games) : undefined,
      text: t.school.gamesText,
      href: has.games ? `${base}/games` : undefined,
    },
    {
      key: "test",
      art: <TestArt />,
      title: t.school.test,
      meta: undefined,
      text: t.school.testText,
      href: undefined,
    },
  ];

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
        <section aria-labelledby="steps-title">
          <h2 id="steps-title" className="text-lg font-semibold tracking-tight text-ink">
            {t.teacher.topic.steps}
          </h2>
          <ol className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-6">
            {steps.map((s, i) => (
              <MaterialCard
                key={s.key}
                band={bandOf(grade)}
                step={fill(t.teacher.topic.step, i + 1)}
                art={s.art}
                title={s.title}
                meta={s.meta}
                text={s.text}
                href={s.href}
                open={t.school.open}
                wide={i >= 3}
                delay={80 + i * 70}
              />
            ))}
          </ol>
        </section>
      </Container>
    </>
  );
}
