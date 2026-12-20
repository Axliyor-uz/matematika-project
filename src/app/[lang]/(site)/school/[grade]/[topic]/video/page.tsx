import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { gradeLabel } from "@/content/education";
import { findTopic } from "@/content/topics";
import { videoFor, youtubeEmbed } from "@/content/videos";
import { getDictionary, getLocale } from "@/i18n/server";
import { PageHero, PageSkeleton } from "@/components/catalog/page-hero";
import { Container } from "@/components/home/primitives";
import { topicsWithContent } from "@/lessons";
import { routes } from "@/lib/routes";

type Params = PageProps<"/[lang]/school/[grade]/[topic]/video">["params"];

export async function generateStaticParams() {
  return topicsWithContent()
    .filter(({ grade, slug }) => videoFor(grade, slug))
    .map(({ grade, slug }) => ({ grade: String(grade), topic: slug }));
}

async function readTopic(params: Params) {
  const { grade: g, topic: slug } = await params;
  const grade = Number(g);
  const topic = findTopic(grade, slug);
  const video = videoFor(grade, slug);
  if (!topic || !video) notFound();
  return { grade, slug, topic, video };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/school/[grade]/[topic]/video">): Promise<Metadata> {
  const [t, locale, { topic }] = await Promise.all([getDictionary(), getLocale(), readTopic(params)]);
  return { title: `${t.school.video} · ${(topic.subtitle ?? topic.title)[locale]}` };
}

/** The topic's video lesson, embedded from YouTube. */
export default function VideoPage({ params }: PageProps<"/[lang]/school/[grade]/[topic]/video">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <VideoContent params={params} />
    </Suspense>
  );
}

async function VideoContent({ params }: { params: Params }) {
  const [t, locale, { grade, slug, topic, video }] = await Promise.all([getDictionary(), getLocale(), readTopic(params)]);
  const base = `${routes.school(locale)}/${grade}/${slug}`;
  const title = (topic.subtitle ?? topic.title)[locale];

  return (
    <>
      <PageHero
        crumbs={[
          { label: t.levels.school.title, href: routes.school(locale) },
          { label: gradeLabel(t.school.grade, grade), href: `${routes.school(locale)}/${grade}` },
          { label: title, href: base },
          { label: t.school.video },
        ]}
        crumbsLabel={t.nav.breadcrumb}
        eyebrow={title}
        title={t.school.video}
        text={t.school.videoText}
      />

      <Container className="py-12 sm:py-14 lg:py-16">
        <div className="animate-rise overflow-hidden rounded-[1.5rem] bg-black shadow-card ring-1 ring-line motion-reduce:animate-none">
          <iframe
            src={youtubeEmbed(video.youtubeId)}
            title={`${t.school.video} · ${title}`}
            className="aspect-video w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      </Container>
    </>
  );
}
