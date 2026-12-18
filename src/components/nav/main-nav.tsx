"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CaretDownIcon, ListIcon, MagnifyingGlassIcon, MedalIcon, XIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { LogoMark } from "../logo-mark";
import { LocaleSwitcher } from "../locale-switcher";
import { A11yMenu } from "../a11y-menu";
import { AccountActions } from "./account-actions";
import { MobileNav } from "./mobile-nav";
import { OlympiadPanel, SchoolPanel, UniversityPanel } from "./nav-panels";
import { Kbd, SearchDialog } from "./search-dialog";
import type { MenuKey, NavData } from "./types";

/** Desired panel widths (px); clamped to the viewport. */
const PANEL_WIDTH: Record<MenuKey, number> = { school: 760, university: 520, olympiad: 660 };
const EDGE = 16;

const FOCUSABLE = "a[href], button:not([disabled])";

/**
 * Site navigation (disclosure pattern, not an ARIA menu):
 * - panels open on click; clicking the open trigger, clicking outside,
 *   Escape or tabbing away closes them; only one is open at a time;
 * - ArrowDown on a trigger opens it and moves into the panel, arrows move
 *   between links inside, ArrowLeft/Right move between top-level items;
 * - "/" or Ctrl/⌘ K opens search.
 */
export function MainNav({ data }: { data: NavData }) {
  const { labels, locale } = data;
  const pathname = usePathname() ?? "";
  const [open, setOpen] = useState<MenuKey | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [panelLeft, setPanelLeft] = useState(EDGE);
  const [panelWidth, setPanelWidth] = useState(0);
  const headerRef = useRef<HTMLElement>(null);
  const triggers = useRef<Partial<Record<MenuKey, HTMLButtonElement | null>>>({});
  const panels = useRef<Partial<Record<MenuKey, HTMLDivElement | null>>>({});
  const focusOnOpen = useRef(false);
  const uid = useId();
  const mobileId = `${uid}-mobile`;

  const section = pathname.startsWith(`/${locale}/school`)
    ? "school"
    : pathname.startsWith(`/${locale}/university`)
      ? "university"
      : pathname.startsWith(`/${locale}/kindergarten`)
        ? "kindergarten"
        : null;

  const close = useCallback((returnFocus = false) => {
    setOpen((current) => {
      if (returnFocus && current) triggers.current[current]?.focus();
      return null;
    });
  }, []);

  // Place the open panel under its trigger, kept inside the viewport.
  const place = useCallback(() => {
    if (!open) return;
    const trigger = triggers.current[open];
    if (!trigger) return;
    const vw = document.documentElement.clientWidth;
    const width = Math.min(PANEL_WIDTH[open], vw - EDGE * 2);
    const left = trigger.getBoundingClientRect().left - 20;
    setPanelWidth(width);
    setPanelLeft(Math.max(EDGE, Math.min(left, vw - width - EDGE)));
  }, [open]);

  useLayoutEffect(place, [place]);

  useEffect(() => {
    if (!open) return;
    window.addEventListener("resize", place);
    const onPointer = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(true);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    if (focusOnOpen.current) {
      focusOnOpen.current = false;
      requestAnimationFrame(() => panels.current[open]?.querySelector<HTMLElement>(FOCUSABLE)?.focus());
    }
    return () => {
      window.removeEventListener("resize", place);
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, place, close]);

  // Global shortcut: "/" or Ctrl/⌘ K opens search (not while typing).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen(null);
        setSearchOpen(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const closeMobile = useCallback(() => setMobileOpen(false), []);
  const openSearch = () => {
    setOpen(null);
    setMobileOpen(false);
    setSearchOpen(true);
  };

  /* Keyboard ------------------------------------------------------------- */

  const topLevel = () =>
    Array.from(headerRef.current?.querySelectorAll<HTMLElement>("[data-nav-top]") ?? []);

  const moveTop = (from: HTMLElement, dir: 1 | -1) => {
    const items = topLevel();
    const i = items.indexOf(from);
    items[(i + dir + items.length) % items.length]?.focus();
  };

  const onTopKey = (e: React.KeyboardEvent<HTMLElement>, key?: MenuKey) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      moveTop(e.currentTarget, e.key === "ArrowRight" ? 1 : -1);
    } else if (key && e.key === "ArrowDown") {
      e.preventDefault();
      if (open === key) panels.current[key]?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
      else {
        focusOnOpen.current = true;
        setOpen(key);
      }
    }
  };

  const onPanelKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(e.key)) return;
    const links = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE));
    const i = links.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    e.preventDefault();
    const next =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? links.length - 1
          : e.key === "ArrowDown" || e.key === "ArrowRight"
            ? Math.min(i + 1, links.length - 1)
            : i - 1;
    if (next < 0 && open) triggers.current[open]?.focus();
    else links[next]?.focus();
  };

  /** Tabbing out of an item (trigger + panel) closes its panel. */
  const onItemBlur = (e: React.FocusEvent<HTMLLIElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(null);
  };

  /* Render --------------------------------------------------------------- */

  const menus: { key: MenuKey; label: string; marker?: React.ReactNode }[] = [
    { key: "school", label: labels.school },
    { key: "university", label: labels.university },
    {
      key: "olympiad",
      label: labels.olympiad,
      marker: <MedalIcon size={16} weight="fill" className="text-gold-deep" />,
    },
  ];

  const panelFor = (key: MenuKey) => {
    const onNavigate = () => setOpen(null);
    if (key === "school") return <SchoolPanel data={data.school} labels={labels} onNavigate={onNavigate} />;
    if (key === "university") return <UniversityPanel data={data.university} labels={labels} onNavigate={onNavigate} />;
    return <OlympiadPanel data={data.olympiad} labels={labels} onNavigate={onNavigate} />;
  };

  const itemClass = (active: boolean, expanded: boolean) =>
    cn(
      "relative inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[15px] font-medium whitespace-nowrap transition-colors",
      expanded ? "bg-sunken text-ink" : active ? "text-ink" : "text-ink-2 hover:bg-sunken hover:text-ink",
    );

  const activeBar = <span aria-hidden="true" className="absolute inset-x-3.5 -bottom-[15px] h-0.5 rounded-full bg-brand" />;

  return (
    <header
      ref={headerRef}
      className={cn(
        "sticky top-0 z-40 border-b transition-colors duration-200",
        open || mobileOpen ? "border-line bg-paper" : "border-line/80 bg-paper/85 backdrop-blur-xl backdrop-saturate-150",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:px-6 lg:h-[4.5rem] lg:gap-6 lg:px-8">
        <Link
          href={data.homeHref}
          aria-label={`${data.siteName} — ${labels.home}`}
          data-nav-top
          onKeyDown={(e) => onTopKey(e)}
          className="group mr-auto flex shrink-0 items-center gap-2.5 rounded-xl lg:mr-0"
        >
          <LogoMark className="size-9" />
          <span className="text-[17px] font-semibold tracking-[-0.02em]">{data.siteName}</span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label={labels.main} className="hidden lg:block">
          <ul className="flex items-center gap-0.5">
            <li>
              <Link
                href={data.kindergarten.href}
                data-nav-top
                onKeyDown={(e) => onTopKey(e)}
                aria-current={section === "kindergarten" ? "page" : undefined}
                className={itemClass(section === "kindergarten", false)}
              >
                {labels.kindergarten}
                {section === "kindergarten" && activeBar}
              </Link>
            </li>
            {menus.map(({ key, label, marker }) => {
              const expanded = open === key;
              const panelId = `${uid}-${key}`;
              return (
                <li key={key} onBlur={onItemBlur}>
                  <button
                    ref={(el) => {
                      triggers.current[key] = el;
                    }}
                    type="button"
                    data-nav-top
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() => setOpen(expanded ? null : key)}
                    onKeyDown={(e) => onTopKey(e, key)}
                    className={itemClass(section === key, expanded)}
                  >
                    {marker}
                    {label}
                    <CaretDownIcon
                      size={12}
                      weight="bold"
                      className={cn("text-ink-3 transition-transform duration-300 ease-(--ease-out-quart)", expanded && "rotate-180")}
                    />
                    {section === key && !expanded && activeBar}
                  </button>

                  <AnimatePresence>
                    {expanded && (
                      <motion.div
                        ref={(el: HTMLDivElement | null) => {
                          panels.current[key] = el;
                        }}
                        id={panelId}
                        onKeyDown={onPanelKey}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
                        transition={{ duration: 0.2, ease: [0.25, 1, 0.5, 1] }}
                        style={{ left: panelLeft, width: panelWidth || PANEL_WIDTH[key] }}
                        className="absolute top-[calc(100%+8px)] rounded-2xl bg-surface p-5 shadow-pop ring-1 ring-line"
                      >
                        {panelFor(key)}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Utilities */}
        <div className="flex items-center gap-1.5 lg:ml-auto">
          <button
            type="button"
            onClick={openSearch}
            aria-label={labels.search}
            aria-keyshortcuts="/ Control+K Meta+K"
            className="group inline-flex size-10 items-center justify-center gap-2.5 rounded-full text-ink-2 transition-colors hover:bg-sunken hover:text-ink min-[1360px]:w-40 min-[1360px]:justify-start min-[1360px]:bg-surface min-[1360px]:pr-2 min-[1360px]:pl-3.5 min-[1360px]:ring-1 min-[1360px]:ring-line min-[1360px]:hover:bg-surface min-[1360px]:hover:ring-line-strong"
          >
            <MagnifyingGlassIcon size={19} className="shrink-0" />
            <span className="hidden flex-1 text-left text-sm text-ink-3 min-[1360px]:inline">{labels.search}</span>
            <Kbd className="hidden min-[1360px]:inline-flex">/</Kbd>
          </button>

          <div className="hidden items-center gap-1.5 lg:flex">
            <A11yMenu labels={labels.a11y} />
            <LocaleSwitcher current={locale} label={labels.language} variant="compact" />
            <span aria-hidden="true" className="mx-1.5 h-6 w-px bg-line" />
            <AccountActions labels={labels} />
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls={mobileId}
            aria-label={mobileOpen ? labels.closeMenu : labels.menu}
            className="grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-sunken lg:hidden"
          >
            {mobileOpen ? <XIcon size={22} /> : <ListIcon size={22} />}
          </button>
        </div>
      </div>

      <MobileNav
        id={mobileId}
        data={data}
        open={mobileOpen}
        onClose={closeMobile}
        onSearch={openSearch}
        activeSection={section}
      />

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} search={data.search} closeLabel={data.closeLabel} />
    </header>
  );
}

