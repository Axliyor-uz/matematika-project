import Link from "next/link";
import type { ComponentType } from "react";
import {
  ArrowRightIcon,
  BooksIcon,
  BookOpenTextIcon,
  CaretDownIcon,
  NotePencilIcon,
  ProjectorScreenChartIcon,
} from "@phosphor-icons/react/ssr";
import type { IconProps } from "@phosphor-icons/react";
import { gradeLabel } from "@/content/education";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { bandStyles } from "@/components/catalog/band-styles";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/routes";
import { hasKind, teacherLibrary, type LibraryTopic, type MaterialKind } from "./library";

const fill = (template: string, n: number) => template.replace("{n}", String(n));

const kindIcon: Record<MaterialKind, ComponentType<IconProps>> = {
  library: BooksIcon,
  games: ProjectorScreenChartIcon,
};

const kindChip: Record<MaterialKind, string> = {
  library: "bg-art-sky-soft text-uni-ink",
  games: "bg-art-coral-soft text-warm-ink",
};

const pill =
  "inline-flex h-9 items-center gap-1.5 rounded-full bg-surface px-3.5 text-[13px] font-semibold text-ink-2 ring-1 ring-line transition-colors hover:bg-brand hover:text-on-brand hover:ring-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

/** Heading for a teacher page: icon, title, lead and an optional count chip. */
export function TeacherPageHeader({
  icon: Icon,
  chip,
  title,
  text,
  meta,
}: {
  icon: ComponentType<IconProps>;
  chip: string;
  title: string;
  text: string;
  meta?: string[];
}) {
  return (
    <header className="flex animate-rise items-start gap-4 motion-reduce:animate-none sm:gap-5">
      <span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl sm:size-14", chip)}>
        <Icon aria-hidden="true" size={26} weight="duotone" />
      </span>
      <div className="min-w-0 flex-1">
        <h1 className="text-[clamp(1.75rem,1.4rem+1.2vw,2.25rem)] leading-tight font-semibold tracking-[-0.028em] text-ink">
          {title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-pretty text-ink-2">{text}</p>
        {meta && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {meta.map((m) => (
              <li
                key={m}
                className="inline-flex h-7 items-center rounded-full bg-surface px-3 text-[13px] font-semibold text-ink-2 ring-1 ring-line"
              >
                {m}
              </li>
            ))}
          </ul>
        )}
      </div>
    </header>
  );
}

/** Library rows: the title opens the topic; pills open its textbook and workbook directly. */
function LibraryRow({ t, locale, grade, topic, n }: { t: Dictionary; locale: Locale; grade: number; topic: LibraryTopic; n: number }) {
  const href = routes.teacherSchool(locale, grade, topic.slug);
  return (
    <li className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
      <Link href={href} className="group flex min-w-0 flex-1 items-center gap-4">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface text-[13px] font-semibold text-ink-3 tabular-nums ring-1 ring-line transition-colors group-hover:bg-brand group-hover:text-on-brand group-hover:ring-brand">
          {n}
        </span>
        <span className="min-w-0">
          <span className="block text-[15px] leading-snug font-medium text-ink transition-colors group-hover:text-brand-ink">
            {topic.title}
          </span>
          <span className="mt-0.5 block text-[13px] text-ink-3">
            {fill(t.school.pageN, topic.page)}
            {topic.exercises > 0 && ` · ${fill(t.school.exercises, topic.exercises)}`}
          </span>
        </span>
      </Link>
      <div className="flex flex-wrap gap-1.5 pl-12 sm:pl-0">
        {topic.materials.book && (
          <Link href={`${href}/book`} className={pill}>
            <BookOpenTextIcon aria-hidden="true" size={15} weight="duotone" />
            {t.school.book}
          </Link>
        )}
        {topic.materials.workbook && (
          <Link href={`${href}/workbook`} className={pill}>
            <NotePencilIcon aria-hidden="true" size={15} weight="duotone" />
            {t.school.workbook}
          </Link>
        )}
      </div>
    </li>
  );
}

/** Board-game rows: the whole row opens the topic's games. */
function GamesRow({ t, locale, grade, topic, n }: { t: Dictionary; locale: Locale; grade: number; topic: LibraryTopic; n: number }) {
  return (
    <li>
      <Link
        href={routes.teacherSchool(locale, grade, topic.slug, "games")}
        className="group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-brand-tint/60 sm:px-6"
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface text-[13px] font-semibold text-ink-3 tabular-nums ring-1 ring-line transition-colors group-hover:bg-brand group-hover:text-on-brand group-hover:ring-brand">
          {n}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] leading-snug font-medium text-ink transition-colors group-hover:text-brand-ink">
            {topic.title}
          </span>
          <span className="mt-0.5 block text-[13px] text-ink-3">
            {fill(t.school.pageN, topic.page)} · {fill(t.play.count, topic.games)}
          </span>
        </span>
        <span className="hidden h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold text-ink-2 ring-1 ring-line transition-colors group-hover:bg-brand group-hover:text-on-brand group-hover:ring-brand sm:inline-flex">
          {t.school.open}
          <ArrowRightIcon aria-hidden="true" size={13} weight="bold" />
        </span>
        <ArrowRightIcon aria-hidden="true" size={16} weight="bold" className="shrink-0 text-ink-4 sm:hidden" />
      </Link>
    </li>
  );
}

/** Library or board games across every ready grade: grade cards, chapters that fold, a row per topic. */
export function TeacherMaterials({ t, locale, kind }: { t: Dictionary; locale: Locale; kind: MaterialKind }) {
  const page = kind === "library" ? t.teacher.pages.library : t.teacher.pages.boardGames;
  const grades = teacherLibrary(locale)
    .map((g) => ({
      ...g,
      chapters: g.chapters
        .map((c) => ({ ...c, topics: c.topics.filter((topic) => hasKind(topic, kind)) }))
        .filter((c) => c.topics.length > 0),
    }))
    .filter((g) => g.chapters.length > 0);
  const topics = grades.flatMap((g) => g.chapters.flatMap((c) => c.topics));
  const meta =
    kind === "library"
      ? [
          `${t.school.book}: ${topics.filter((x) => x.materials.book).length}`,
          fill(t.school.exercises, topics.reduce((n, x) => n + x.exercises, 0)),
        ]
      : [fill(t.school.topics, topics.length), fill(t.play.count, topics.reduce((n, x) => n + x.games, 0))];
  const Row = kind === "library" ? LibraryRow : GamesRow;

  return (
    <div className="space-y-8">
      <TeacherPageHeader icon={kindIcon[kind]} chip={kindChip[kind]} title={page.title} text={page.text} meta={meta} />

      <div className="space-y-6">
        {grades.map((g, gi) => {
          const band = bandStyles[g.band];
          const n = g.chapters.reduce((m, c) => m + c.topics.length, 0);
          return (
            <section
              key={g.grade}
              aria-labelledby={`grade-${g.grade}`}
              style={{ animationDelay: `${80 + gi * 80}ms` }}
              className="animate-rise overflow-hidden rounded-[1.5rem] bg-surface shadow-card ring-1 ring-line motion-reduce:animate-none"
            >
              <header className="flex items-center gap-4 border-b border-line px-4 py-4 sm:px-6">
                <span
                  className={cn(
                    "grid size-11 shrink-0 place-items-center rounded-xl text-xl font-semibold tabular-nums",
                    band.soft,
                    band.ink,
                  )}
                >
                  {g.grade}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 id={`grade-${g.grade}`} className="text-lg leading-snug font-semibold text-ink">
                    {gradeLabel(t.school.grade, g.grade)}
                  </h2>
                  <p className="text-[13px] text-ink-3">{fill(t.school.topics, n)}</p>
                </div>
                <Link
                  href={routes.teacherSchool(locale, g.grade)}
                  className="hidden items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover sm:inline-flex"
                >
                  {t.teacher.gradePage}
                  <ArrowRightIcon aria-hidden="true" size={14} weight="bold" />
                </Link>
              </header>

              <div className="divide-y divide-line">
                {g.chapters.map((chapter, ci) => (
                  <details key={chapter.title} open={ci === 0} className="group/chapter">
                    <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3.5 transition-colors select-none hover:bg-sunken/50 sm:px-6 [&::-webkit-details-marker]:hidden">
                      <span className="min-w-0 flex-1 text-[15px] font-semibold text-ink">{chapter.title}</span>
                      <span className="text-[13px] text-ink-3 tabular-nums">{fill(t.school.topics, chapter.topics.length)}</span>
                      <CaretDownIcon
                        aria-hidden="true"
                        size={16}
                        weight="bold"
                        className="text-ink-3 transition-transform duration-300 group-open/chapter:rotate-180 motion-reduce:transition-none"
                      />
                    </summary>
                    <ol className="divide-y divide-line border-t border-line bg-paper/40">
                      {chapter.topics.map((topic, ti) => (
                        <Row key={topic.slug} t={t} locale={locale} grade={g.grade} topic={topic} n={ti + 1} />
                      ))}
                    </ol>
                  </details>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
