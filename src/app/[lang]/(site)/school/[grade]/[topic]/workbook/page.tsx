import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import { findTopic } from "@/content/topics";
import { workbookFor } from "@/content/workbook";
import { getDictionary, getLocale } from "@/i18n/server";
import { LevelPage } from "@/components/catalog/level-page";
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

/** The topic's workbook exercises; each card opens a full-screen exercise page. */
export default async function WorkbookPage({ params }: PageProps<"/[lang]/school/[grade]/[topic]/workbook">) {
  const [t, locale, { grade, slug, topic, exercises }] = await Promise.all([getDictionary(), getLocale(), readTopic(params)]);
  const playable = !!workbookPlayerFor(grade, slug);
  const base = `/${locale}/school/${grade}/${slug}`;

  return (
    <LevelPage back={{ href: base, label: (topic.subtitle ?? topic.title)[locale] }}>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <h1 className="animate-rise text-[clamp(2rem,6vw,3rem)] leading-tight font-semibold tracking-[-0.035em] motion-reduce:animate-none">
          {t.school.workbook}
        </h1>
        <span className="pb-1.5 text-sm text-ink-3">{fill(t.school.exercises, exercises.length)}</span>
      </div>

      <ul className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {exercises.map((ex, i) => {
          const href = playable ? `${base}/workbook/${ex.n}` : undefined;
          const inner = (
            <>
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-book-orange text-base font-bold text-white shadow-[0_3px_0_var(--color-book-orange-deep)]">
                {ex.n}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] leading-snug font-medium text-pretty text-ink sm:text-base">
                  {ex.title[locale]}
                </span>
                <span className="mt-1 block text-xs font-medium text-ink-3">
                  {t.school.workbook} · {fill(t.school.pageN, ex.page)}
                </span>
              </span>
              {href && (
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center self-center rounded-full bg-ink text-paper transition-transform duration-300 ease-(--ease-spring) group-hover:translate-x-0.5"
                >
                  <ArrowRightIcon size={16} weight="bold" />
                </span>
              )}
            </>
          );
          const className = cn(
            "group flex h-full items-start gap-4 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-line sm:p-5",
            href && "transition-[translate,box-shadow] duration-400 ease-(--ease-out-quart) hover:-translate-y-0.5 hover:shadow-card-hover",
          );
          return (
            <li key={ex.n} className="animate-rise motion-reduce:animate-none" style={{ animationDelay: `${i * 40}ms` }}>
              {href ? (
                <Link href={href} className={className}>
                  {inner}
                </Link>
              ) : (
                <div className={className}>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </LevelPage>
  );
}
