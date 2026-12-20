"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ListIcon, XIcon } from "@phosphor-icons/react";
import { ThemeToggle } from "@/components/layout/theme";
import { ProfileMenu } from "@/components/layout/nav/profile-menu";
import type { NavAccount } from "@/components/layout/nav/types";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { cn } from "@/lib/cn";
import {
  isActive,
  SidebarNav,
  useSidebarBoot,
  type SchoolNav,
  type SidebarGroup,
  type SidebarLabels,
} from "./sidebar";

/** What the top bar needs to name every step of the current path. */
export type TrailLabels = {
  /** The teacher area's root path, e.g. "/uz/teacher". */
  base: string;
  /** Names by path under the root: "school/1" → "1-sinf", "school/1/object-properties" → topic. */
  labels: Record<string, string>;
  /** Names of a topic's own pages by last segment: "book" → "Darslik". */
  pages: Record<string, string>;
};

type Crumb = { label: string; href: string };

/** Where you are: the sidebar section, then each named step below it. */
function trailOf(pathname: string, trail: TrailLabels, section?: { title: string; href: string }): Crumb[] {
  if (!section) return [];
  const crumbs: Crumb[] = [{ label: section.title, href: section.href }];
  if (!pathname.startsWith(`${trail.base}/`)) return crumbs;
  const parts = pathname.slice(trail.base.length + 1).split("/").filter(Boolean);
  for (let i = 2; i <= parts.length; i++) {
    const key = parts.slice(0, i).join("/");
    const label = trail.labels[key] ?? trail.pages[parts[i - 1]];
    if (!label) break;
    crumbs.push({ label, href: `${trail.base}/${key}` });
  }
  return crumbs;
}

type ShellProps = {
  groups: SidebarGroup[];
  school: SchoolNav;
  trail: TrailLabels;
  labels: SidebarLabels & { title: string; menu: string; closeMenu: string; account: string; breadcrumb: string };
  theme: Dictionary["nav"]["theme"];
  institute: string[];
  homeHref: string;
  account: NavAccount;
  children: React.ReactNode;
};

const FOCUSABLE = "a[href], button:not([disabled])";

/**
 * Teacher area frame: a sidebar fixed to the left edge (top to bottom), and
 * beside it a slim top bar (where you are · theme · profile) above the page.
 * Below lg the sidebar becomes a drawer opened from the top bar.
 */
export function TeacherShell({ groups, school, trail, labels, theme, institute, homeHref, account, children }: ShellProps) {
  useSidebarBoot();
  const pathname = usePathname() ?? "";
  const [drawer, setDrawer] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const profileTrigger = useRef<HTMLButtonElement | null>(null);
  const profilePanel = useRef<HTMLDivElement | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const uid = useId();

  const current = groups.flatMap((g) => g.items).find((item) => isActive(pathname, item));
  const crumbs = trailOf(pathname, trail, current);
  const closeDrawer = useCallback(() => setDrawer(false), []);

  // Profile popover: outside click and Escape close it.
  useEffect(() => {
    if (!profileOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (!profileRef.current?.contains(e.target as Node)) setProfileOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setProfileOpen(false);
        profileTrigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [profileOpen]);

  // Drawer: Escape closes, the page behind does not scroll, focus moves inside.
  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => drawerRef.current?.querySelector<HTMLElement>('[aria-current="page"]')?.focus());
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [drawer]);

  const onPanelKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE));
    const i = items.indexOf(document.activeElement as HTMLElement);
    e.preventDefault();
    items[Math.max(0, Math.min(items.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))]?.focus();
  };

  const navProps = { groups, school, labels, institute, homeHref };

  return (
    <>
      {/* Desktop: fixed to the left edge, full height. */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[18rem] border-r border-line bg-surface transition-[width] duration-300 ease-(--ease-out-quart) motion-reduce:transition-none lg:block collapsed:w-[5rem]">
        <SidebarNav {...navProps} />
      </aside>

      {/* Phone / tablet drawer */}
      <AnimatePresence>
        {drawer && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.button
              type="button"
              aria-label={labels.closeMenu}
              onClick={closeDrawer}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-ink/30 backdrop-blur-[2px]"
            />
            <motion.div
              ref={drawerRef}
              id={`${uid}-drawer`}
              role="dialog"
              aria-modal="true"
              aria-label={labels.label}
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%", transition: { duration: 0.2 } }}
              transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] }}
              className="absolute inset-y-0 left-0 w-[min(20rem,88vw)] border-r border-line bg-surface shadow-pop"
            >
              <button
                type="button"
                onClick={closeDrawer}
                aria-label={labels.closeMenu}
                className="absolute top-4 right-2 z-10 grid size-10 place-items-center rounded-full text-ink-2 transition-colors hover:bg-sunken hover:text-ink"
              >
                <XIcon size={20} />
              </button>
              <SidebarNav {...navProps} foldable={false} onNavigate={closeDrawer} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex min-h-dvh flex-1 flex-col transition-[padding] duration-300 ease-(--ease-out-quart) motion-reduce:transition-none lg:pl-[18rem] collapsed:pl-[5rem]">
        {/* Mini top bar */}
        <header className="sticky top-0 z-20 border-b border-line bg-paper/85 backdrop-blur-xl backdrop-saturate-150">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:h-[4.5rem] lg:px-8">
            <button
              type="button"
              onClick={() => setDrawer(true)}
              aria-expanded={drawer}
              aria-controls={`${uid}-drawer`}
              aria-label={labels.menu}
              className="-ml-2 grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-sunken lg:hidden"
            >
              <ListIcon size={22} />
            </button>

            <nav aria-label={labels.breadcrumb} className="min-w-0 flex-1">
              <ol className="flex min-w-0 items-center gap-2.5 text-[15px]">
                <li className="shrink-0 font-medium text-ink-3 max-sm:hidden">{labels.title}</li>
                {crumbs.map((crumb, i) => {
                  const last = i === crumbs.length - 1;
                  return (
                    <li
                      key={crumb.href}
                      className={cn("flex min-w-0 items-center gap-2.5", !last && "max-md:hidden", last ? "shrink" : "shrink-[2]")}
                    >
                      <span aria-hidden="true" className={cn("text-ink-4", i === 0 && "max-sm:hidden")}>
                        /
                      </span>
                      {last ? (
                        <span aria-current="page" className="truncate font-semibold text-ink">
                          {crumb.label}
                        </span>
                      ) : (
                        <Link
                          href={crumb.href}
                          className="truncate font-medium text-ink-3 transition-colors hover:text-ink"
                        >
                          {crumb.label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>

            <ThemeToggle labels={theme} />
            <span aria-hidden="true" className="mx-1 h-6 w-px bg-line max-sm:hidden" />
            <div ref={profileRef}>
              <ProfileMenu
                account={account}
                label={labels.account}
                open={profileOpen}
                panelId={`${uid}-account`}
                onToggle={() => setProfileOpen((v) => !v)}
                onNavigate={() => setProfileOpen(false)}
                triggerRef={(el) => {
                  profileTrigger.current = el;
                }}
                panelRef={(el) => {
                  profilePanel.current = el;
                }}
                onTriggerKeyDown={(e) => {
                  if (e.key !== "ArrowDown") return;
                  e.preventDefault();
                  if (!profileOpen) setProfileOpen(true);
                  requestAnimationFrame(() => profilePanel.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus());
                }}
                onPanelKeyDown={onPanelKey}
              />
            </div>
          </div>
        </header>

        <main id="main" className="flex-1 px-4 pt-6 pb-14 sm:px-6 lg:px-8 lg:pt-8">
          <div className="mx-auto w-full max-w-[84rem]">{children}</div>
        </main>
      </div>
    </>
  );
}
