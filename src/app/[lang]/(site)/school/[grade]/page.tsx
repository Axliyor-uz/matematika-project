import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { bandOf, gradeLabel } from "@/content/education";
import { gradeTopics, gradesWithTopics } from "@/content/topics";
import { getDictionary, getLocale } from "@/i18n/server";
import { LevelPage } from "@/components/catalog/level-page";
import { TopicCard, chapterAccents } from "@/components/catalog/topic-card";
import { bandStyles } from "@/components/catalog/band-styles";
import { hasTopic } from "@/lessons";
import { cn } from "@/lib/cn";

export async function generateStaticParams() {
  return gradesWithTopics.map((g) => ({ grade: String(g) }));
}

async function readGrade(params: PageProps<"/[lang]/school/[grade]">["params"]) {
  const grade = Number((await params).grade);
  const chapters = gradeTopics[grade];
  if (!chapters) notFound();
  return { grade, chapters };
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/school/[grade]">): Promise<Metadata> {
  const [t, { grade }] = await Promise.all([getDictionary(), readGrade(params)]);
  return { title: gradeLabel(t.school.grade, grade) };
}

const fill = (template: string, n: number) => template.replace("{n}", String(n));

export default async function GradePage({ params }: PageProps<"/[lang]/school/[grade]">) {
  const [t, locale, { grade, chapters }] = await Promise.all([
    getDictionary(),
    getLocale(),
    readGrade(params),
  ]);
  const band = bandStyles[bandOf(grade)];
  const topicCount = chapters.reduce((n, c) => n + c.lessons.length, 0);

  return (
    <LevelPage back={{ href: `/${locale}/school`, label: t.levels.school.title }}>
      <div className="grid gap-8 lg:grid-cols-[15rem_1fr] lg:gap-12">
        {/* Grade summary + chapter jump links (sticky on desktop) */}
        <aside className="self-start lg:sticky lg:top-28">
          <div className="flex items-center gap-4 lg:block">
            <div
              className={cn(
                "relative grid size-18 shrink-0 place-items-center rounded-3xl lg:aspect-4/3 lg:size-auto",
                band.soft,
              )}
            >
              <span
                className={cn(
                  "text-4xl leading-none font-semibold tracking-[-0.05em] tabular-nums lg:text-[6rem]",
                  band.ink,
                )}
              >
                {grade}
              </span>
            </div>
            <div className="lg:mt-6">
              <h1 className="text-[1.75rem] leading-tight font-semibold tracking-[-0.03em] lg:text-4xl">
                {gradeLabel(t.school.grade, grade)}
              </h1>
              <p className="mt-1 text-sm text-ink-3">
                {fill(t.school.chapters, chapters.length)} · {fill(t.school.topics, topicCount)}
              </p>
            </div>
          </div>

          <nav aria-label={t.school.contents} className="mt-8 hidden lg:block">
            <p className="mb-2 text-xs font-semibold tracking-wider text-ink-3 uppercase">
              {t.school.contents}
            </p>
            <ol className="space-y-0.5">
              {chapters.map((c, i) => (
                <li key={i}>
                  <a
                    href={`#chapter-${i + 1}`}
                    className="group flex items-center gap-3 rounded-xl px-2 py-2 text-[15px] text-ink-2 transition-colors hover:bg-surface hover:text-ink"
                  >
                    <span
                      className={cn(
                        "size-2 shrink-0 rounded-full transition-transform group-hover:scale-150",
                        chapterAccents[i % chapterAccents.length].badge,
                      )}
                    />
                    {c.title[locale]}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        {/* Chapters, each with a grid of topic cards */}
        <div className="space-y-12 sm:space-y-14">
          {chapters.map((chapter, i) => {
            const accent = chapterAccents[i % chapterAccents.length];
            let lessonNo = 0;

            return (
              <section
                key={i}
                id={`chapter-${i + 1}`}
                aria-labelledby={`chapter-${i + 1}-title`}
                className="scroll-mt-24"
              >
                <header className="mb-4 flex items-center gap-3 sm:mb-5">
                  <span
                    className={cn(
                      "grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold text-white",
                      accent.badge,
                    )}
                  >
                    {i + 1}
                  </span>
                  <h2
                    id={`chapter-${i + 1}-title`}
                    className="min-w-0 text-xl leading-snug font-semibold tracking-tight sm:text-2xl"
                  >
                    {chapter.title[locale]}
                  </h2>
                  <span className="ml-auto shrink-0 text-sm text-ink-3 tabular-nums">
                    {fill(t.school.topics, chapter.lessons.length)}
                  </span>
                </header>

                <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
                  {chapter.lessons.map((lesson, j) => {
                    if (!lesson.kind) lessonNo++;
                    return (
                      <TopicCard
                        key={j}
                        title={lesson.title[locale]}
                        number={lessonNo}
                        kind={lesson.kind}
                        accent={accent}
                        delay={j * 45}
                        href={
                          hasTopic(grade, lesson.slug)
                            ? `/${locale}/school/${grade}/${lesson.slug}`
                            : undefined
                        }
                      />
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </LevelPage>
  );
}
