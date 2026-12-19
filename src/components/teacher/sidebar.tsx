"use client";

import Link from "next/link";
import { usePathname, useServerInsertedHTML } from "next/navigation";
import { useLayoutEffect, useRef, useSyncExternalStore, type ComponentType } from "react";
import {
  BabyIcon,
  BackpackIcon,
  BooksIcon,
  CertificateIcon,
  ExamIcon,
  GraduationCapIcon,
  MedalIcon,
  ProjectorScreenChartIcon,
  SidebarSimpleIcon,
  SquaresFourIcon,
  UsersThreeIcon,
  type IconProps,
} from "@phosphor-icons/react";
import { Brand } from "@/components/layout/brand";
import { cn } from "@/lib/cn";

/*
 * Teacher sidebar: a light panel pinned to the left edge, top to bottom, with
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
} satisfies Record<string, ComponentType<IconProps>>;

export type SidebarIcon = keyof typeof icons;
export type SidebarItem = { key: string; title: string; href: string; icon: SidebarIcon; exact?: boolean };
export type SidebarGroup = { key: string; title?: string; items: SidebarItem[] };
export type SidebarLabels = { label: string; collapse: string; expand: string };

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
  labels,
  institute,
  homeHref,
  onNavigate,
  foldable = true,
}: {
  groups: SidebarGroup[];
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

  return (
    <nav aria-label={labels.label} className="flex h-full flex-col">
      <div className={cn("flex h-[4.5rem] shrink-0 items-center px-4 collapsed:justify-center collapsed:px-0", !foldable && "pr-12")}>
        <Link href={homeHref} onClick={onNavigate} className="min-w-0 rounded-2xl">
          <Brand lines={institute} textClassName="text-[13.5px] sm:text-[14px] collapsed:sr-only" />
        </Link>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pt-3 pb-4 [scrollbar-width:thin] collapsed:overflow-visible collapsed:px-0">
        {groups.map((group, gi) => (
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
        ))}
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
