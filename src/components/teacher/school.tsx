import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRightIcon,
  BackpackIcon,
  NotePencilIcon,
  PlayCircleIcon,
  PuzzlePieceIcon,
} from "@phosphor-icons/react/ssr";
import { bandOf, gradeLabel } from "@/content/education";
import { findTopic, gradeTopics } from "@/content/topics";
import { videoFor, youtubeEmbed } from "@/content/videos";
import { workbookFor } from "@/content/workbook";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { GradeIllustration } from "@/components/art/grade-illustrations";
import {
  BookArt,
  GamesArt,
  TestArt,
  VideoArt,
  WorkbookArt,
} from "@/components/art/mode-art";
import { ArtCard } from "@/components/catalog/art-card";
import { gameArt } from "@/components/catalog/artwork";
import { bandStyles } from "@/components/catalog/band-styles";
import { GradeCard } from "@/components/catalog/grade-card";
import { Breadcrumbs } from "@/components/catalog/page-hero";
import { gradeGroups } from "@/components/layout/nav/grade-groups";
import { gameName, gamesFor } from "@/games";
import { hasTopic, topicMaterials, workbookPlayerFor } from "@/lessons";
import { cn } from "@/lib/cn";
import type { AreaRole } from "@/lib/roles";
import { routes } from "@/lib/routes";
import { BandHero, MaterialCard } from "./band-hero";
import {
  GradeSearch,
  GradeSearchProvider,
  GradeTopics,
  type GradeChapter,
} from "./grade-topics";

const fill = (template: string, n: number | string) =>
  template.replace("{n}", String(n));

type Crumb = { label: string; href?: string };

/** Page heading inside the teacher frame: crumbs, a badge, title, lead and chips. */
export function TeacherHeading({
  crumbs,
  crumbsLabel,
  badge,
  title,
  text,
  chips,
}: {
  crumbs?: Crumb[];
  crumbsLabel: string;
  badge: ReactNode;
  title: string;
  text?: string;
  chips?: string[];
}) {
  return (
    <header className="animate-rise motion-reduce:animate-none">
      {crumbs && crumbs.length > 1 && (
        <div className="mb-5">
          <Breadcrumbs items={crumbs} label={crumbsLabel} />
        </div>
      )}
      <div className="flex items-start gap-4 sm:gap-5">
        {badge}
        <div className="min-w-0 flex-1">
          <h1 className="text-[clamp(1.75rem,1.4rem+1.2vw,2.25rem)] leading-tight font-semibold tracking-[-0.028em] text-balance text-ink">
            {title}
          </h1>
          {text && (
            <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-pretty text-ink-2">
              {text}
            </p>
          )}
          {chips && chips.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {chips.map((chip) => (
                <li
                  key={chip}
                  className="inline-flex h-7 items-center rounded-full bg-surface px-3 text-[13px] font-semibold text-ink-2 ring-1 ring-line"
                >
                  {chip}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </header>
  );
}

const iconBadge = (Icon: typeof BackpackIcon, tone: string) => (
  <span
    className={cn(
      "grid size-12 shrink-0 place-items-center rounded-2xl sm:size-14",
      tone,
    )}
  >
    <Icon aria-hidden="true" size={26} weight="duotone" />
  </span>
);

/** Crumbs from the teacher's School page down to a topic page. */
function schoolCrumbs(
  role: AreaRole,
  t: Dictionary,
  locale: Locale,
  grade?: number,
  topic?: { slug: string; title: string },
  leaf?: string,
) {
  const crumbs: Crumb[] = [
    { label: t.teacher.nav.school, href: routes.areaSchool(locale, role) },
  ];
  if (grade)
    crumbs.push({
      label: gradeLabel(t.school.grade, grade),
      href: routes.areaSchool(locale, role, grade),
    });
  if (grade && topic)
    crumbs.push({
      label: topic.title,
      href: routes.areaSchool(locale, role, grade, topic.slug),
    });
  if (leaf) crumbs.push({ label: leaf });
  delete crumbs[crumbs.length - 1].href;
  return crumbs;
}

/* -------------------------------------------------------------------------- */

/** All grades by stage; ready ones open inside the teacher area. */
export function TeacherSchool({
  t,
  locale,
  role = "teacher",
}: {
  t: Dictionary;
  locale: Locale;
  /** Which area the links stay in. */
  role?: AreaRole;
}) {
  const groups = gradeGroups(t, locale);
  const topicCount = (n: number) =>
    (gradeTopics[n] ?? [])
      .flatMap((c) => c.lessons)
      .filter((l) => hasTopic(n, l.slug)).length;
  // A grade still in the works shows how many topics its textbook has, if known.
  const lessonCount = (n: number) =>
    (gradeTopics[n] ?? []).flatMap((c) => c.lessons).length;

  return (
    <div className="space-y-10">
      <TeacherHeading
        crumbsLabel={t.nav.breadcrumb}
        badge={iconBadge(BackpackIcon, "bg-brand-soft text-brand-ink")}
        title={t.school.heroTitle}
        text={t.teacher.sections.school}
      />

      {groups.map((group, gi) => (
        <section key={group.band} aria-labelledby={`band-${group.band}`}>
          <div className="mb-4 flex items-baseline gap-3">
            <span
              aria-hidden="true"
              className={cn(
                "h-[3px] w-5 self-center rounded-full",
                bandStyles[group.band].bar,
              )}
            />
            <h2
              id={`band-${group.band}`}
              className="text-lg font-semibold tracking-tight text-ink"
            >
              {group.title}
            </h2>
            <span className="text-sm font-medium text-ink-3">
              {group.range}
            </span>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-[repeat(auto-fill,minmax(19rem,1fr))]">
            {group.grades.map((grade, i) => (
              <GradeCard
                key={grade.n}
                n={grade.n}
                label={grade.label}
                band={group.band}
                meta={
                  grade.available
                    ? fill(t.school.topics, topicCount(grade.n))
                    : lessonCount(grade.n)
                      ? fill(t.school.topics, lessonCount(grade.n))
                      : undefined
                }
                href={
                  grade.available
                    ? routes.areaSchool(locale, role, grade.n)
                    : undefined
                }
                delay={gi * 80 + i * 40}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** One grade, in its stage colour: a short header with the grade drawing, then the topic list. */
export function TeacherGrade({
  t,
  locale,
  role = "teacher",
  grade,
}: {
  t: Dictionary;
  locale: Locale;
  /** Which area the links stay in. */
  role?: AreaRole;
  grade: number;
}) {
  const band = bandOf(grade);
  const chapters = gradeTopics[grade] ?? [];

  const data: GradeChapter[] = chapters.map((chapter, ci) => {
    let no = 0;
    return {
      title: chapter.title[locale],
      badge: fill(t.school.chapter, ci + 1),
      topics: chapter.lessons.map((lesson, li) => {
        if (!lesson.kind) no++;
        const open = hasTopic(grade, lesson.slug);
        const m = open
          ? topicMaterials(grade, lesson.slug)
          : { book: false, video: false, workbook: false, games: false };
        const base = lesson.slug
          ? routes.areaSchool(locale, role, grade, lesson.slug)
          : "";
        return {
          slug: lesson.slug ?? `${ci}-${li}`,
          title: (lesson.subtitle ?? lesson.title)[locale],
          page: lesson.page,
          kind: lesson.kind,
          number: no,
          href: open ? base : undefined,
          links: {
            book: m.book ? `${base}/book` : undefined,
            video: m.video ? `${base}/video` : undefined,
            workbook: m.workbook ? `${base}/workbook` : undefined,
            games: m.games ? `${base}/games` : undefined,
          },
          counts: {
            exercises:
              m.workbook && lesson.slug
                ? (workbookFor(grade, lesson.slug)?.length ?? 0)
                : 0,
            games:
              m.games && lesson.slug ? gamesFor(grade, lesson.slug).length : 0,
          },
        };
      }),
    };
  });

  return (
    <GradeSearchProvider>
      <div className="space-y-8">
        <BandHero
          band={band}
          crumbs={schoolCrumbs(role, t, locale, grade)}
          crumbsLabel={t.nav.breadcrumb}
          eyebrow={t.menu.school.groups[band].title}
          title={gradeLabel(t.school.grade, grade)}
          aside={<GradeIllustration grade={grade} />}
          actions={
            <GradeSearch
              label={t.teacher.topic.search}
              clear={t.teacher.topic.clear}
            />
          }
        />

        <GradeTopics
          chapters={data}
          band={band}
          labels={{
            all: t.teacher.topic.all,
            empty: t.teacher.topic.empty,
            page: t.school.pageN,
            topics: t.school.topics,
            exercises: t.school.exercises,
            games: t.play.count,
            materials: {
              book: t.school.book,
              video: t.school.video,
              workbook: t.school.workbook,
              games: t.school.games,
              test: t.school.test,
            },
          }}
        />
      </div>
    </GradeSearchProvider>
  );
}

/** The topic's five materials as lesson steps, in teaching order. What is not made yet answers with a "coming soon" notice. */
export function TeacherTopic({
  t,
  locale,
  role = "teacher",
  grade,
  slug,
}: {
  t: Dictionary;
  locale: Locale;
  /** Which area the links stay in. */
  role?: AreaRole;
  grade: number;
  slug: string;
}) {
  const band = bandOf(grade);
  const topic = findTopic(grade, slug)!;
  const chapter = gradeTopics[grade]?.find((c) => c.lessons.includes(topic));
  const title = (topic.subtitle ?? topic.title)[locale];
  const has = topicMaterials(grade, slug);
  const exercises = workbookFor(grade, slug)?.length ?? 0;
  const games = has.games ? gamesFor(grade, slug).length : 0;
  const base = routes.areaSchool(locale, role, grade, slug);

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
    <div className="space-y-10">
      <BandHero
        band={band}
        crumbs={schoolCrumbs(role, t, locale, grade, { slug, title })}
        crumbsLabel={t.nav.breadcrumb}
        eyebrow={[gradeLabel(t.school.grade, grade), chapter?.title[locale]]
          .filter(Boolean)
          .join(" · ")}
        title={title}
        text={t.school.hubText}
        chips={[fill(t.school.pageN, topic.page)]}
        aside={<GradeIllustration grade={grade} />}
      />

      <section aria-labelledby="steps-title">
        <h2
          id="steps-title"
          className="text-lg font-semibold tracking-tight text-ink"
        >
          {t.teacher.topic.steps}
        </h2>
        <ol className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-6">
          {steps.map((s, i) => (
            <MaterialCard
              key={s.key}
              band={band}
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
    </div>
  );
}

/** The topic's workbook exercises; each opens full screen. */
export function TeacherTopicWorkbook({
  t,
  locale,
  role = "teacher",
  grade,
  slug,
}: {
  t: Dictionary;
  locale: Locale;
  /** Which area the links stay in. */
  role?: AreaRole;
  grade: number;
  slug: string;
}) {
  const topic = findTopic(grade, slug)!;
  const title = (topic.subtitle ?? topic.title)[locale];
  const exercises = workbookFor(grade, slug) ?? [];
  const playable = !!workbookPlayerFor(grade, slug);
  const base = routes.areaSchool(locale, role, grade, slug);

  return (
    <div className="space-y-8">
      <TeacherHeading
        crumbs={schoolCrumbs(
          role,
          t,
          locale,
          grade,
          { slug, title },
          t.school.workbook,
        )}
        crumbsLabel={t.nav.breadcrumb}
        badge={iconBadge(NotePencilIcon, "bg-art-sun-soft text-gold-ink")}
        title={t.school.workbook}
        text={t.school.exercisesText}
        chips={[title, fill(t.school.exercises, exercises.length)]}
      />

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
                <span className="mt-1 block text-[13px] text-ink-3">
                  {fill(t.school.pageN, ex.page)}
                </span>
              </span>
              {href ? (
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-tint text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-on-brand"
                >
                  <ArrowRightIcon size={16} weight="bold" />
                </span>
              ) : (
                <span className="shrink-0 text-xs font-semibold text-ink-4">
                  {t.school.soon}
                </span>
              )}
            </>
          );
          const row = "flex items-center gap-4 px-4 py-3.5 sm:px-6 sm:py-4";
          return (
            <li
              key={ex.n}
              className="animate-rise motion-reduce:animate-none"
              style={{ animationDelay: `${Math.min(i, 10) * 35}ms` }}
            >
              {href ? (
                <Link
                  href={href}
                  className={cn(
                    row,
                    "group transition-colors hover:bg-brand-tint/70",
                  )}
                >
                  {inner}
                </Link>
              ) : (
                <div className={row}>{inner}</div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** The topic's games; each opens full screen. */
export function TeacherTopicGames({
  t,
  locale,
  role = "teacher",
  grade,
  slug,
}: {
  t: Dictionary;
  locale: Locale;
  /** Which area the links stay in. */
  role?: AreaRole;
  grade: number;
  slug: string;
}) {
  const topic = findTopic(grade, slug)!;
  const title = (topic.subtitle ?? topic.title)[locale];
  const games = gamesFor(grade, slug);
  const base = routes.areaSchool(locale, role, grade, slug);

  return (
    <div className="space-y-8">
      <TeacherHeading
        crumbs={schoolCrumbs(role, t, locale, grade, { slug, title }, t.play.title)}
        crumbsLabel={t.nav.breadcrumb}
        badge={iconBadge(PuzzlePieceIcon, "bg-art-coral-soft text-warm-ink")}
        title={t.play.title}
        text={t.play.note}
        chips={[title, fill(t.play.count, games.length)]}
      />

      <ul className="grid gap-4 sm:gap-5 md:grid-cols-2 2xl:grid-cols-3">
        {games.map((id, i) => (
          <li key={id}>
            <ArtCard
              art={gameArt[id]}
              href={`${base}/games/${id}`}
              title={t.play.games[gameName(grade, slug, id)].title}
              description={t.play.games[gameName(grade, slug, id)].text}
              index={i}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The topic's video lesson, embedded from YouTube. */
export function TeacherTopicVideo({
  t,
  locale,
  role = "teacher",
  grade,
  slug,
}: {
  t: Dictionary;
  locale: Locale;
  /** Which area the links stay in. */
  role?: AreaRole;
  grade: number;
  slug: string;
}) {
  const topic = findTopic(grade, slug)!;
  const title = (topic.subtitle ?? topic.title)[locale];
  const video = videoFor(grade, slug)!;

  return (
    <div className="space-y-8">
      <TeacherHeading
        crumbs={schoolCrumbs(role, t, locale, grade, { slug, title }, t.school.video)}
        crumbsLabel={t.nav.breadcrumb}
        badge={iconBadge(PlayCircleIcon, "bg-art-coral-soft text-warm-ink")}
        title={t.school.video}
        text={t.school.videoText}
        chips={[title]}
      />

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
    </div>
  );
}
