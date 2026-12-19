"use client";

import Link from "next/link";
import { createContext, use, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowCounterClockwiseIcon,
  ArrowRightIcon,
  BookOpenTextIcon,
  ExamIcon,
  LightbulbIcon,
  MagnifyingGlassIcon,
  NotePencilIcon,
  PlayCircleIcon,
  PuzzlePieceIcon,
  XIcon,
  type IconProps,
} from "@phosphor-icons/react";
import type { Band } from "@/content/education";
import { cn } from "@/lib/cn";
import { bandTheme } from "./band-theme";
import { showSoon, SoonButton, SoonToaster } from "./soon-toast";

/*
 * A grade's topics for the teacher: search, filter by material, and under each
 * topic a labelled button for each of its five materials. Everything looks
 * ready; what is not made yet answers a press with a "coming soon" notice.
 */

export type Material = "book" | "video" | "workbook" | "games" | "test";

export type GradeTopic = {
  slug: string;
  title: string;
  page: number;
  kind?: "review" | "problem";
  number: number;
  /** Topic page in the teacher area; absent while the topic has no content. */
  href?: string;
  links: Partial<Record<Material, string>>;
  counts: { exercises: number; games: number };
};

export type GradeChapter = {
  title: string;
  badge: string;
  topics: GradeTopic[];
};

export type GradeTopicsLabels = {
  all: string;
  empty: string;
  page: string;
  topics: string;
  materials: Record<Material, string>;
  exercises: string;
  games: string;
  soonTitle: string;
  soonText: string;
};

const icon: Record<Material, React.ComponentType<IconProps>> = {
  book: BookOpenTextIcon,
  video: PlayCircleIcon,
  workbook: NotePencilIcon,
  games: PuzzlePieceIcon,
  test: ExamIcon,
};

/** The lesson's own order: interactive lesson, its video, then practice, play and a check. */
const order: Material[] = ["book", "video", "workbook", "games", "test"];
const fill = (template: string, n: number | string) =>
  template.replace("{n}", String(n));

/* Search lives in the page header, the list below it: both read one query. */
const SearchContext = createContext<{
  query: string;
  setQuery: (q: string) => void;
} | null>(null);

export function GradeSearchProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState("");
  const value = useMemo(() => ({ query, setQuery }), [query]);
  return <SearchContext value={value}>{children}</SearchContext>;
}

function useSearch() {
  const ctx = use(SearchContext);
  if (!ctx) throw new Error("GradeSearchProvider is missing");
  return ctx;
}

export function GradeSearch({
  label,
  clear,
}: {
  label: string;
  clear: string;
}) {
  const { query, setQuery } = useSearch();
  return (
    <label className="relative block w-full max-w-md">
      <span className="sr-only">{label}</span>
      <MagnifyingGlassIcon
        size={19}
        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-3"
      />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={label}
        className="h-12 w-full rounded-2xl bg-surface pr-11 pl-11 text-[15px] text-ink shadow-card ring-1 ring-line transition-shadow outline-none placeholder:text-ink-4 focus:ring-2 focus:ring-brand/50 [&::-webkit-search-cancel-button]:hidden"
      />
      {query && (
        <button
          type="button"
          onClick={() => setQuery("")}
          aria-label={clear}
          className="absolute top-1/2 right-2.5 grid size-8 -translate-y-1/2 place-items-center rounded-full text-ink-3 hover:bg-sunken hover:text-ink"
        >
          <XIcon size={14} weight="bold" />
        </button>
      )}
    </label>
  );
}

/** Link when the material exists, otherwise a button that says "coming soon" — they look the same. */
function Action({
  href,
  name,
  label,
  className,
  children,
}: {
  href?: string;
  name: string;
  label?: string;
  className: string;
  children: ReactNode;
}) {
  return href ? (
    <Link href={href} aria-label={label} className={className}>
      {children}
    </Link>
  ) : (
    <SoonButton name={name} label={label} className={className}>
      {children}
    </SoonButton>
  );
}

function MaterialPill({
  m,
  href,
  label,
  count,
  detail,
  band,
}: {
  m: Material;
  href?: string;
  label: string;
  count?: number;
  detail?: string;
  band: Band;
}) {
  const Icon = icon[m];
  const theme = bandTheme[band];
  return (
    <Action
      href={href}
      name={label}
      label={detail ? `${label} · ${detail}` : undefined}
      className={cn(
        "group/pill inline-flex h-11 min-w-0 items-center gap-2.5 rounded-xl bg-surface pr-3.5 pl-1.5 text-[13.5px] font-semibold whitespace-nowrap text-ink-2 ring-1 ring-line transition-[background-color,color,box-shadow,translate] duration-200 ease-(--ease-out-quart) hover:-translate-y-0.5 hover:text-ink hover:shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:translate-y-0 motion-reduce:transition-none",
        theme.pill,
      )}
    >
      <span
        className={cn(
          "grid size-8 place-items-center rounded-lg transition-colors duration-200",
          theme.soft,
          theme.ink,
          theme.chip,
        )}
      >
        <Icon aria-hidden="true" size={18} weight="duotone" />
      </span>
      <span className="min-w-0 truncate">{label}</span>
      {!!count && (
        <span className="-mr-1 rounded-md bg-sunken px-1.5 py-0.5 text-xs font-semibold text-ink-3 tabular-nums group-hover/pill:bg-surface/70">
          {count}
        </span>
      )}
    </Action>
  );
}

function TopicRow({
  topic,
  band,
  labels,
}: {
  topic: GradeTopic;
  band: Band;
  labels: GradeTopicsLabels;
}) {
  const theme = bandTheme[band];
  const KindIcon =
    topic.kind === "review"
      ? ArrowCounterClockwiseIcon
      : topic.kind === "problem"
        ? LightbulbIcon
        : null;
  const count = {
    workbook: topic.counts.exercises,
    games: topic.counts.games,
  } as Partial<Record<Material, number>>;
  const detail = {
    workbook: topic.counts.exercises
      ? fill(labels.exercises, topic.counts.exercises)
      : undefined,
    games: topic.counts.games
      ? fill(labels.games, topic.counts.games)
      : undefined,
  } as Partial<Record<Material, string>>;

  return (
    <div
      className={cn(
        "group/row px-4 py-5 transition-colors duration-200 sm:px-6",
        theme.hoverRow,
      )}
    >
      <div className="flex items-start gap-4 sm:gap-5">
        <span
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-2xl text-base font-bold tabular-nums ring-1 transition-transform duration-300 ease-(--ease-spring) group-hover/row:-rotate-6 motion-reduce:transition-none",
            theme.soft,
            theme.ink,
            theme.ring,
          )}
        >
          {KindIcon ? (
            <KindIcon aria-hidden="true" size={19} weight="bold" />
          ) : (
            topic.number
          )}
        </span>

        <Action
          href={topic.href}
          name={topic.title}
          className="block min-w-0 flex-1 self-center rounded-md outline-none focus-visible:underline"
        >
          <span className="block text-base leading-snug font-semibold text-pretty text-ink sm:text-[1.0625rem]">
            {topic.title}
          </span>
          <span className="mt-0.5 block text-[13px] text-ink-3">
            {fill(labels.page, topic.page)}
          </span>
        </Action>

        <Action
          href={topic.href}
          name={topic.title}
          label={topic.title}
          className="hidden size-11 shrink-0 place-items-center rounded-full bg-brand-tint text-brand transition-colors duration-300 group-hover/row:bg-brand group-hover/row:text-on-brand sm:grid"
        >
          <ArrowRightIcon
            aria-hidden="true"
            size={18}
            weight="bold"
            className="transition-transform duration-300 group-hover/row:translate-x-0.5"
          />
        </Action>
      </div>

      {/* Phones: a tidy 2 + 2 + 1 grid; wider: one wrapping row under the title */}
      <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:pl-16 [&>*:last-child]:col-span-2">
        {order.map((m) => (
          <MaterialPill
            key={m}
            m={m}
            href={topic.links[m]}
            label={labels.materials[m]}
            count={count[m]}
            detail={detail[m]}
            band={band}
          />
        ))}
      </div>
    </div>
  );
}

export function GradeTopics({
  chapters,
  band,
  labels,
}: {
  chapters: GradeChapter[];
  band: Band;
  labels: GradeTopicsLabels;
}) {
  const { query } = useSearch();
  const [filter, setFilter] = useState<Material | "all">("all");
  const reduce = useReducedMotion();
  const theme = bandTheme[band];

  const all = chapters.flatMap((c) => c.topics);
  const count = (m: Material) => all.filter((t) => t.links[m]).length;

  const shown = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return chapters
      .map((c) => ({
        ...c,
        topics: c.topics.filter(
          (t) =>
            (filter === "all" || t.links[filter]) &&
            (!q || t.title.toLocaleLowerCase().includes(q)),
        ),
      }))
      .filter((c) => c.topics.length > 0);
  }, [chapters, query, filter]);

  const chips: { key: Material | "all"; label: string; n: number }[] = [
    { key: "all", label: labels.all, n: all.length },
    ...order.map((m) => ({ key: m, label: labels.materials[m], n: count(m) })),
  ];

  return (
    <div className="space-y-6">
      <SoonToaster title={labels.soonTitle} text={labels.soonText} />

      {/* Filter by material: scrolls on phones, wraps on wider screens */}
      <div
        role="toolbar"
        aria-label={labels.topics}
        className="-mx-1 flex gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible"
      >
        {chips.map((c) => {
          const active = filter === c.key;
          const Icon = c.key === "all" ? null : icon[c.key];
          return (
            <button
              key={c.key}
              type="button"
              aria-pressed={active}
              onClick={() => (c.n > 0 ? setFilter(c.key) : showSoon(c.label))}
              className={cn(
                "inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap ring-1 transition-[background-color,color,box-shadow] duration-200",
                active
                  ? cn(theme.solid, "shadow-card ring-transparent")
                  : "bg-surface text-ink-2 ring-line hover:bg-sunken hover:text-ink",
              )}
            >
              {Icon && (
                <Icon
                  aria-hidden="true"
                  size={17}
                  weight={active ? "fill" : "duotone"}
                />
              )}
              {c.label}
              {c.n > 0 && (
                <span
                  className={cn(
                    "rounded-full px-1.5 text-xs tabular-nums",
                    active ? "bg-white/20" : "bg-sunken text-ink-3",
                  )}
                >
                  {c.n}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {shown.length === 0 && (
        <p className="rounded-[1.5rem] border-2 border-dashed border-line px-6 py-12 text-center text-[15px] text-ink-3">
          {labels.empty}
        </p>
      )}

      <AnimatePresence initial={false} mode="popLayout">
        {shown.map((chapter) => (
          <motion.section
            key={chapter.badge}
            layout={!reduce}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={
              reduce
                ? undefined
                : { opacity: 0, transition: { duration: 0.12 } }
            }
            className="overflow-hidden rounded-[1.5rem] bg-surface shadow-card ring-1 ring-line"
          >
            <header
              className={cn(
                "relative flex items-center gap-3 border-b border-line px-4 py-4 sm:px-6",
                theme.wash,
              )}
            >
              <span
                className={cn(
                  "rounded-full px-2.5 py-1 text-xs font-bold",
                  theme.solid,
                )}
              >
                {chapter.badge}
              </span>
              <h2 className="min-w-0 flex-1 truncate text-lg font-semibold tracking-tight text-ink">
                {chapter.title}
              </h2>
              <span className="text-[13px] font-medium text-ink-3 tabular-nums">
                {fill(labels.topics, chapter.topics.length)}
              </span>
            </header>

            <ol className="divide-y divide-line">
              <AnimatePresence initial={false}>
                {chapter.topics.map((topic) => (
                  <motion.li
                    key={topic.slug}
                    layout={!reduce ? "position" : false}
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={
                      reduce
                        ? undefined
                        : { opacity: 0, transition: { duration: 0.1 } }
                    }
                  >
                    <TopicRow topic={topic} band={band} labels={labels} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ol>
          </motion.section>
        ))}
      </AnimatePresence>
    </div>
  );
}
