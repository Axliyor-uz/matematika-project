import Link from "next/link";
import {
  ArrowCounterClockwiseIcon,
  ArrowRightIcon,
  BookOpenIcon,
  LightbulbIcon,
  NotePencilIcon,
  PuzzlePieceIcon,
} from "@phosphor-icons/react/ssr";
import type { Lesson } from "@/content/topics";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";

export type TopicMaterials = { book: boolean; workbook: boolean; games: boolean };

const materialIcons = { book: BookOpenIcon, workbook: NotePencilIcon, games: PuzzlePieceIcon } as const;

/**
 * One topic as a list row: number (or a review / problem icon), title, page,
 * the materials it has, and an arrow. Rows without content are quiet.
 */
export function TopicRow({
  lesson,
  number,
  locale,
  href,
  materials,
  labels,
  delay = 0,
}: {
  lesson: Lesson;
  number: number;
  locale: Locale;
  href?: string;
  materials?: TopicMaterials;
  labels: { page: string; soon: string; content: string; materials: Record<keyof TopicMaterials, string> };
  delay?: number;
}) {
  const KindIcon = lesson.kind === "review" ? ArrowCounterClockwiseIcon : LightbulbIcon;
  const title = (lesson.subtitle ?? lesson.title)[locale];
  const badge = {
    review: "bg-art-sky-soft text-art-sky",
    problem: "bg-art-sun-soft text-gold-ink",
    lesson: "bg-brand-tint text-brand",
  }[lesson.kind ?? "lesson"];

  const body = (
    <>
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-full text-sm font-bold tabular-nums ring-1 ring-inset ring-black/5 dark:ring-white/10",
          href ? badge : "bg-sunken text-ink-4",
        )}
      >
        {lesson.kind ? <KindIcon aria-hidden="true" size={18} weight="bold" /> : number}
      </span>

      <span className="min-w-0 flex-1">
        <span className={cn("block text-[15px] leading-snug font-semibold text-pretty sm:text-base", href ? "text-ink" : "text-ink-3")}>
          {title}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-2 text-[13px] text-ink-3">
          {lesson.subtitle && (
            <>
              <span>{lesson.title[locale]}</span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <span>{labels.page}</span>
        </span>
      </span>

      {href && materials ? (
        <>
          <span className="hidden items-center gap-1 sm:flex">
            <span className="sr-only">{labels.content}:</span>
            {(Object.keys(materialIcons) as (keyof TopicMaterials)[])
              .filter((k) => materials[k])
              .map((k) => {
                const Icon = materialIcons[k];
                return (
                  <span key={k} title={labels.materials[k]} className="grid size-8 place-items-center rounded-lg bg-sunken text-ink-3">
                    <Icon aria-hidden="true" size={16} weight="duotone" />
                    <span className="sr-only">{labels.materials[k]}</span>
                  </span>
                );
              })}
          </span>
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-tint text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-on-brand"
          >
            <ArrowRightIcon size={16} weight="bold" className="transition-transform duration-300 group-hover:translate-x-0.5" />
          </span>
        </>
      ) : (
        <span className="shrink-0 text-xs font-semibold text-ink-4">{labels.soon}</span>
      )}
    </>
  );

  const row = "flex items-center gap-4 px-4 py-3.5 sm:px-6 sm:py-4";
  return (
    <li className="animate-rise motion-reduce:animate-none" style={{ animationDelay: `${delay}ms` }}>
      {href ? (
        <Link
          href={href}
          className={cn(row, "group transition-colors duration-200 hover:bg-brand-tint/70 focus-visible:bg-brand-tint focus-visible:outline-none")}
        >
          {body}
        </Link>
      ) : (
        <div className={row}>{body}</div>
      )}
    </li>
  );
}

/** A chapter: one card with a header and its topics as a divided list. */
export function ChapterCard({
  id,
  badge,
  title,
  meta,
  children,
}: {
  id: string;
  badge: string;
  title: string;
  meta: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 overflow-hidden rounded-[1.5rem] bg-surface shadow-card ring-1 ring-line">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line bg-sunken/40 px-4 py-4 sm:px-6">
        <span className="rounded-full bg-brand px-2.5 py-1 text-xs font-semibold text-on-brand">{badge}</span>
        <h2 id={`${id}-title`} className="min-w-0 flex-1 text-lg leading-snug font-semibold tracking-[-0.015em] text-ink sm:text-xl">
          {title}
        </h2>
        <span className="text-[13px] font-medium text-ink-3 tabular-nums">{meta}</span>
      </header>
      <ol className="divide-y divide-line">{children}</ol>
    </section>
  );
}
