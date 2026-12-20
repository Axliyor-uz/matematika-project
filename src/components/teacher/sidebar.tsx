"use client";

import Link from "next/link";
import { usePathname, useServerInsertedHTML } from "next/navigation";
import { useLayoutEffect, useRef, useSyncExternalStore, type ComponentType } from "react";
import {
  ArrowLeftIcon,
  BabyIcon,
  BackpackIcon,
  BookOpenTextIcon,
  BooksIcon,
  CertificateIcon,
  ExamIcon,
  GraduationCapIcon,
  MathOperationsIcon,
  MedalIcon,
  NotePencilIcon,
  PlayCircleIcon,
  ProjectorScreenChartIcon,
  PuzzlePieceIcon,
  SidebarSimpleIcon,
  SquaresFourIcon,
  UsersThreeIcon,
  type IconProps,
} from "@phosphor-icons/react";
import { Brand } from "@/components/layout/brand";
import { cn } from "@/lib/cn";

/*
 * Role-area sidebar (teacher and student): a light panel pinned to the left edge, top to bottom, with
 * grouped links. On desktop it can fold to an icon rail; the folded state lives
 * on <html data-sidebar="collapsed">, set by an inline script before the first
 * paint (no flash) and kept in localStorage. The `collapsed:` variant (desktop
 * only) styles everything from it.
 */

const STORAGE_KEY = "teacher-sidebar";
const bootScript = `(function(){try{if(localStorage.getItem("${STORAGE_KEY}")==="collapsed")document.documentElement.dataset.sidebar="collapsed"}catch(e){}})()`;

const icons = {
  dashboard: SquaresFourIcon,
  kindergarten: BabyIcon,
  school: BackpackIcon,
  university: GraduationCapIcon,
  imo: MedalIcon,
  sat: ExamIcon,
  certificate: CertificateIcon,
  boardGames: ProjectorScreenChartIcon,
  library: BooksIcon,
  classes: UsersThreeIcon,
  practice: MathOperationsIcon,
} satisfies Record<string, ComponentType<IconProps>>;

export type SidebarIcon = keyof typeof icons;
export type SidebarItem = { key: string; title: string; href: string; icon: SidebarIcon; exact?: boolean };
export type SidebarGroup = { key: string; title?: string; items: SidebarItem[] };
export type SidebarLabels = { label: string; collapse: string; expand: string };

/** One grade as the sidebar shows it while you are inside it. */
export type SchoolNav = {
  /** The School section: the way back to every grade. */
  root: { title: string; href: string };
  grades: Record<
    string,
    {
      label: string;
      href: string;
      chapters: {
        title: string;
        topics: {
          key: string;
          title: string;
          /** Reviews and problem pages have no number. */
          number?: number;
          /** Absent while the topic has no content. */
          href?: string;
          pages: { key: "book" | "video" | "workbook" | "games"; title: string; href: string }[];
        }[];
      }[];
    }
  >;
};

const pageIcons = {
  book: BookOpenTextIcon,
  video: PlayCircleIcon,
  workbook: NotePencilIcon,
  games: PuzzlePieceIcon,
} satisfies Record<SchoolNav["grades"][string]["chapters"][number]["topics"][number]["pages"][number]["key"], ComponentType<IconProps>>;

/** The grade the path is inside, e.g. "/uz/teacher/school/1/…" → that grade. */
const gradeIn = (pathname: string, school: SchoolNav) => {
  const g = pathname.startsWith(`${school.root.href}/`) ? pathname.slice(school.root.href.length + 1).split("/")[0] : "";
  return school.grades[g];
};

const under = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

export const isActive = (pathname: string, item: SidebarItem) =>
  item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-sidebar"] });
  return () => observer.disconnect();
}
const isCollapsed = () => document.documentElement.dataset.sidebar === "collapsed";

function setCollapsed(next: boolean) {
  if (next) document.documentElement.dataset.sidebar = "collapsed";
  else delete document.documentElement.dataset.sidebar;
  try {
    localStorage.setItem(STORAGE_KEY, next ? "collapsed" : "open");
  } catch {
    /* the choice still applies for this visit */
  }
}

/** Injects the boot script into the first HTML and re-applies the choice after client navigation. */
export function useSidebarBoot() {
  const inserted = useRef(false);
  useServerInsertedHTML(() => {
    if (inserted.current) return null;
    inserted.current = true;
    return <script dangerouslySetInnerHTML={{ __html: bootScript }} />;
  });
  useLayoutEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "collapsed") document.documentElement.dataset.sidebar = "collapsed";
    } catch {
      /* storage unavailable */
    }
  }, []);
}

/** Hover / focus label beside an icon, shown only while the rail is folded. */
function Tip({ children }: { children: string }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-full z-10 ml-3 hidden -translate-y-1/2 rounded-lg bg-ink px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-paper opacity-0 shadow-pop transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 collapsed:block"
    >
      {children}
    </span>
  );
}

const row =
  "group relative flex h-11 w-full items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition-[background-color,color] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-brand/50 collapsed:mx-auto collapsed:w-11 collapsed:justify-center collapsed:px-0";

/** The sidebar's contents: brand, grouped links, fold toggle (desktop). */
export function SidebarNav({
  groups,
  school,
  labels,
  institute,
  homeHref,
  onNavigate,
  foldable = true,
}: {
  groups: SidebarGroup[];
  school?: SchoolNav;
  labels: SidebarLabels;
  institute: string[];
  homeHref: string;
  onNavigate?: () => void;
  /** The phone drawer has no fold toggle. */
  foldable?: boolean;
}) {
  const pathname = usePathname() ?? "";
  const collapsed = useSyncExternalStore(subscribe, isCollapsed, () => false);
  const toggleLabel = collapsed ? labels.expand : labels.collapse;
  const grade = school && gradeIn(pathname, school);

  return (
    <nav aria-label={labels.label} className="flex h-full flex-col">
      <div className={cn("flex h-[4.5rem] shrink-0 items-center px-4 collapsed:justify-center collapsed:px-0", !foldable && "pr-12")}>
        <Link href={homeHref} onClick={onNavigate} className="min-w-0 rounded-2xl">
          <Brand lines={institute} textClassName="text-[13.5px] sm:text-[14px] collapsed:sr-only" />
        </Link>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pt-3 pb-4 [scrollbar-width:thin] collapsed:overflow-visible collapsed:px-0">
        {school && grade ? (
          <GradeNav school={school} grade={grade} pathname={pathname} onNavigate={onNavigate} />
        ) : (
          groups.map((group, gi) => (
          <div
            key={group.key}
            role="group"
            aria-labelledby={group.title ? `sb-${group.key}` : undefined}
            className={cn(gi > 0 && "mt-5")}
          >
            {group.title && (
              <>
                <p
                  id={`sb-${group.key}`}
                  className="px-3 pb-2 text-[11px] font-semibold tracking-[0.12em] text-ink-3 uppercase collapsed:sr-only"
                >
                  {group.title}
                </p>
                <span aria-hidden="true" className="mx-auto mb-2 hidden h-px w-6 bg-line collapsed:block" />
              </>
            )}
            <ul className="grid gap-0.5">
              {group.items.map((item) => {
                const Icon = icons[item.icon];
                const active = isActive(pathname, item);
                return (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        row,
                        active
                          ? "bg-brand-tint font-semibold text-brand-ink dark:bg-brand-soft"
                          : "text-ink-2 hover:bg-sunken hover:text-ink",
                      )}
                    >
                      <Icon
                        size={21}
                        weight={active ? "fill" : "regular"}
                        className={cn("shrink-0", active ? "text-brand" : "text-ink-3 group-hover:text-ink-2")}
                      />
                      <span className="truncate collapsed:sr-only">{item.title}</span>
                      <Tip>{item.title}</Tip>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          ))
        )}
      </div>

      {foldable && (
        <div className="shrink-0 border-t border-line px-4 py-3 collapsed:px-0">
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-expanded={!collapsed}
            className={cn(row, "text-ink-3 hover:bg-sunken hover:text-ink")}
          >
            <SidebarSimpleIcon size={21} className="shrink-0" />
            <span className="truncate collapsed:sr-only">{toggleLabel}</span>
            <Tip>{toggleLabel}</Tip>
          </button>
        </div>
      )}
    </nav>
  );
}

/**
 * Inside a grade: the way back to School, the grade itself, then its topics by
 * chapter. The open topic unfolds into its materials (Darslik, Video dars …).
 */
function GradeNav({
  school,
  grade,
  pathname,
  onNavigate,
}: {
  school: SchoolNav;
  grade: SchoolNav["grades"][string];
  pathname: string;
  onNavigate?: () => void;
}) {
  const onGrade = pathname === grade.href;
  return (
    <div className="grid gap-0.5">
      <Link href={school.root.href} onClick={onNavigate} className={cn(row, "text-ink-3 hover:bg-sunken hover:text-ink")}>
        <ArrowLeftIcon size={19} className="shrink-0" />
        <span className="truncate collapsed:sr-only">{school.root.title}</span>
        <Tip>{school.root.title}</Tip>
      </Link>

      <Link
        href={grade.href}
        onClick={onNavigate}
        aria-current={onGrade ? "page" : undefined}
        className={cn(
          row,
          "mt-1 text-[16px] font-semibold",
          onGrade ? "bg-brand-tint text-brand-ink dark:bg-brand-soft" : "text-ink hover:bg-sunken",
        )}
      >
        <BackpackIcon size={21} weight={onGrade ? "fill" : "duotone"} className="shrink-0 text-brand" />
        <span className="truncate collapsed:sr-only">{grade.label}</span>
        <Tip>{grade.label}</Tip>
      </Link>

      {grade.chapters.map((chapter, ci) => (
        <div key={ci} role="group" aria-labelledby={`sb-ch-${ci}`} className="mt-4">
          <p
            id={`sb-ch-${ci}`}
            className="truncate px-3 pb-2 text-[11px] font-semibold tracking-[0.12em] text-ink-3 uppercase collapsed:sr-only"
          >
            {chapter.title}
          </p>
          <span aria-hidden="true" className="mx-auto mb-2 hidden h-px w-6 bg-line collapsed:block" />
          <ul className="grid gap-0.5">
            {chapter.topics.map((topic) => {
              const active = !!topic.href && under(pathname, topic.href);
              const here = active && pathname === topic.href;
              const badge = (
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full text-[12px] font-bold tabular-nums",
                    active ? "bg-brand text-on-brand" : "bg-sunken text-ink-3 group-hover:text-ink-2",
                  )}
                >
                  {topic.number ?? "•"}
                </span>
              );
              const inner = (
                <>
                  {badge}
                  <span className="line-clamp-2 leading-snug collapsed:sr-only">{topic.title}</span>
                  <Tip>{topic.title}</Tip>
                </>
              );
              return (
                <li key={topic.key}>
                  {topic.href ? (
                    <Link
                      href={topic.href}
                      onClick={onNavigate}
                      aria-current={here ? "page" : undefined}
                      className={cn(
                        row,
                        "h-auto min-h-11 py-2",
                        active
                          ? "bg-brand-tint font-semibold text-brand-ink dark:bg-brand-soft"
                          : "text-ink-2 hover:bg-sunken hover:text-ink",
                      )}
                    >
                      {inner}
                    </Link>
                  ) : (
                    <div className={cn(row, "h-auto min-h-11 py-2 text-ink-4")}>{inner}</div>
                  )}

                  {active && topic.pages.length > 0 && (
                    <ul className="mt-0.5 mb-1 ml-[1.6rem] grid gap-0.5 border-l border-line pl-2 collapsed:hidden">
                      {topic.pages.map((page) => {
                        const Icon = pageIcons[page.key];
                        const on = under(pathname, page.href);
                        return (
                          <li key={page.key}>
                            <Link
                              href={page.href}
                              onClick={onNavigate}
                              aria-current={on ? "page" : undefined}
                              className={cn(
                                row,
                                "h-9 text-[14px]",
                                on ? "font-semibold text-brand-ink" : "text-ink-3 hover:bg-sunken hover:text-ink",
                              )}
                            >
                              <Icon size={18} weight={on ? "fill" : "regular"} className={cn("shrink-0", on && "text-brand")} />
                              <span className="truncate">{page.title}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
