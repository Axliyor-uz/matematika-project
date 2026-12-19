import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { bandOf, gradeLabel } from "@/content/education";
import { gradeTopics, gradesWithTopics } from "@/content/topics";
import { getDictionary, getLocale } from "@/i18n/server";
import { GradeArt } from "@/components/art/grade-art";
import { PageHero, PageSkeleton } from "@/components/catalog/page-hero";
import { ChapterCard, TopicRow } from "@/components/catalog/topic-list";
import { Container } from "@/components/home/primitives";
import { hasTopic, topicMaterials } from "@/lessons";
import { routes } from "@/lib/routes";

type Params = PageProps<"/[lang]/school/[grade]">["params"];

export async function generateStaticParams() {
  return gradesWithTopics.map((g) => ({ grade: String(g) }));
}

async function readGrade(params: Params) {
  const grade = Number((await params).grade);
  const chapters = gradeTopics[grade];
  if (!chapters) notFound();
  return { grade, chapters };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/school/[grade]">): Promise<Metadata> {
  const [t, { grade }] = await Promise.all([getDictionary(), readGrade(params)]);
  return { title: gradeLabel(t.school.grade, grade) };
}

const fill = (template: string, n: number) => template.replace("{n}", String(n));
const chip = "rounded-full bg-surface/80 px-3.5 py-1.5 text-sm font-semibold text-ink-2 ring-1 ring-line backdrop-blur-sm";

/** Params are URL data: read them inside Suspense so the shell stays shared. */
export default function GradePage({ params }: PageProps<"/[lang]/school/[grade]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <GradeContent params={params} />
    </Suspense>
  );
}

async function GradeContent({ params }: { params: Params }) {
  const [t, locale, { grade, chapters }] = await Promise.all([getDictionary(), getLocale(), readGrade(params)]);
  const band = bandOf(grade);
  const group = t.menu.school.groups[band];
  const lessons = chapters.flatMap((c) => c.lessons);
  const ready = lessons.filter((l) => hasTopic(grade, l.slug)).length;
  const base = `${routes.school(locale)}/${grade}`;

  return (
    <>
      <PageHero
        crumbs={[
          { label: t.nav.home, href: routes.home(locale) },
          { label: t.levels.school.title, href: routes.school(locale) },
          { label: gradeLabel(t.school.grade, grade) },
        ]}
        crumbsLabel={t.nav.breadcrumb}
        eyebrow={group.title}
        title={gradeLabel(t.school.grade, grade)}
        text={group.text}
        art={<GradeArt grade={grade} band={band} />}
      >
        <ul className="flex flex-wrap gap-2">
          <li className={chip}>{fill(t.school.chapters, chapters.length)}</li>
          <li className={chip}>{fill(t.school.topics, lessons.length)}</li>
          <li className={`${chip} text-brand`}>{fill(t.school.ready, ready)}</li>
        </ul>
      </PageHero>

      <Container className="py-12 sm:py-14 lg:py-16">
        {chapters.length > 1 && (
          <nav aria-label={t.school.contents} className="mb-8">
            <ol className="flex flex-wrap gap-2">
              {chapters.map((chapter, i) => (
                <li key={i}>
                  <a
                    href={`#chapter-${i + 1}`}
                    className="inline-flex items-center gap-2 rounded-full bg-surface px-3.5 py-2 text-sm font-medium text-ink-2 ring-1 ring-line transition-colors hover:bg-brand-tint hover:text-brand-ink"
                  >
                    <span className="text-ink-4 tabular-nums">{i + 1}</span>
                    {chapter.title[locale]}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="space-y-6 sm:space-y-8">
          {chapters.map((chapter, i) => {
            let lessonNo = 0;
            return (
              <ChapterCard
                key={i}
                id={`chapter-${i + 1}`}
                badge={fill(t.school.chapter, i + 1)}
                title={chapter.title[locale]}
                meta={fill(t.school.topics, chapter.lessons.length)}
              >
                {chapter.lessons.map((lesson, j) => {
                  if (!lesson.kind) lessonNo++;
                  const open = hasTopic(grade, lesson.slug);
                  return (
                    <TopicRow
                      key={j}
                      lesson={lesson}
                      number={lessonNo}
                      locale={locale}
                      href={open ? `${base}/${lesson.slug}` : undefined}
                      materials={open ? topicMaterials(grade, lesson.slug) : undefined}
                      labels={{
                        page: fill(t.school.pageN, lesson.page),
                        soon: t.school.soon,
                        content: t.school.content,
                        materials: { book: t.school.book, workbook: t.school.workbook, games: t.school.games },
                      }}
                      delay={Math.min(j, 10) * 35}
                    />
                  );
                })}
              </ChapterCard>
            );
          })}
        </div>
      </Container>
    </>
  );
}
