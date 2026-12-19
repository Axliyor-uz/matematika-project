import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { gradeLabel } from "@/content/education";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import { findTopic } from "@/content/topics";
import { workbookFor } from "@/content/workbook";
import { getDictionary, getLocale } from "@/i18n/server";
import { PageHero, PageSkeleton } from "@/components/catalog/page-hero";
import { Container } from "@/components/home/primitives";
import { routes } from "@/lib/routes";
import { topicsWithContent, workbookPlayerFor } from "@/lessons";
import { cn } from "@/lib/cn";

export async function generateStaticParams() {
  return topicsWithContent()
    .filter(({ grade, slug }) => workbookFor(grade, slug))
    .map(({ grade, slug }) => ({ grade: String(grade), topic: slug }));
}

async function readTopic(params: PageProps<"/[lang]/school/[grade]/[topic]/workbook">["params"]) {
  const { grade: g, topic: slug } = await params;
  const grade = Number(g);
  const topic = findTopic(grade, slug);
  const exercises = workbookFor(grade, slug);
  if (!topic || !exercises) notFound();
  return { grade, slug, topic, exercises };
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/school/[grade]/[topic]/workbook">): Promise<Metadata> {
  const [t, locale, { topic }] = await Promise.all([getDictionary(), getLocale(), readTopic(params)]);
  return { title: `${t.school.workbook} · ${(topic.subtitle ?? topic.title)[locale]}` };
}

const fill = (template: string, n: number | string) => template.replace("{n}", String(n));

/** The topic's workbook exercises as one list; each row opens a full-screen exercise. */
export default function WorkbookPage({ params }: PageProps<"/[lang]/school/[grade]/[topic]/workbook">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <WorkbookContent params={params} />
    </Suspense>
  );
}

async function WorkbookContent({ params }: { params: PageProps<"/[lang]/school/[grade]/[topic]/workbook">["params"] }) {
  const [t, locale, { grade, slug, topic, exercises }] = await Promise.all([getDictionary(), getLocale(), readTopic(params)]);
  const playable = !!workbookPlayerFor(grade, slug);
  const base = `${routes.school(locale)}/${grade}/${slug}`;
  const title = (topic.subtitle ?? topic.title)[locale];

  return (
    <>
      <PageHero
        crumbs={[
          { label: t.levels.school.title, href: routes.school(locale) },
          { label: gradeLabel(t.school.grade, grade), href: `${routes.school(locale)}/${grade}` },
          { label: title, href: base },
          { label: t.school.workbook },
        ]}
        crumbsLabel={t.nav.breadcrumb}
        eyebrow={title}
        title={t.school.workbook}
        text={t.school.exercisesText}
      >
        <p className="inline-flex rounded-full bg-surface/80 px-3.5 py-1.5 text-sm font-semibold text-ink-2 ring-1 ring-line">
          {fill(t.school.exercises, exercises.length)}
        </p>
      </PageHero>

      <Container className="py-12 sm:py-14 lg:py-16">
        <ol className="divide-y divide-line overflow-hidden rounded-[1.5rem] bg-surface shadow-card ring-1 ring-line">
          {exercises.map((ex, i) => {
            const href = playable ? `${base}/workbook/${ex.n}` : undefined;
            const inner = (
              <>
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-book-orange text-base font-bold text-white shadow-[0_3px_0_var(--color-book-orange-deep)]">
                  {ex.n}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] leading-snug font-semibold text-pretty text-ink sm:text-base">
                    {ex.title[locale]}
                  </span>
                  <span className="mt-1 block text-[13px] text-ink-3">{fill(t.school.pageN, ex.page)}</span>
                </span>
                {href ? (
                  <span
                    aria-hidden="true"
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-tint text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-on-brand"
                  >
                    <ArrowRightIcon size={16} weight="bold" />
                  </span>
                ) : (
                  <span className="shrink-0 text-xs font-semibold text-ink-4">{t.school.soon}</span>
                )}
              </>
            );
            const row = "flex items-center gap-4 px-4 py-3.5 sm:px-6 sm:py-4";
            return (
              <li key={ex.n} className="animate-rise motion-reduce:animate-none" style={{ animationDelay: `${Math.min(i, 10) * 35}ms` }}>
                {href ? (
                  <Link href={href} className={cn(row, "group transition-colors hover:bg-brand-tint/70")}>
                    {inner}
                  </Link>
                ) : (
                  <div className={row}>{inner}</div>
                )}
              </li>
            );
          })}
        </ol>
      </Container>
    </>
  );
}
