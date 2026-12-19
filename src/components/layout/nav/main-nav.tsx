"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CaretDownIcon, ListIcon, MedalIcon, XIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { Brand } from "../brand";
import { ThemeToggle } from "../theme";
import { AccountActions } from "./account-actions";
import { MobileNav } from "./mobile-nav";
import { OlympiadPanel, SchoolPanel, UniversityPanel } from "./nav-panels";
import { ProfileMenu } from "./profile-menu";
import type { MenuKey, NavData, OpenKey } from "./types";

/** Desired panel widths (px); clamped to the viewport. */
const PANEL_WIDTH: Record<MenuKey, number> = { school: 520, university: 340, olympiad: 340 };
const EDGE = 16;

const FOCUSABLE = "a[href], button:not([disabled])";

/** Top-level items: the current section is a green tinted pill, an open one a grey pill. */
const topItem =
  "inline-flex h-11 items-center gap-1.5 rounded-full px-4 text-base font-semibold tracking-[-0.01em] whitespace-nowrap transition-colors";
const itemActive = "bg-brand-soft text-brand-ink";
const itemOpen = "bg-sunken text-ink";
const itemIdle = "text-ink-2 hover:bg-sunken hover:text-ink";

/**
 * Site navigation (disclosure pattern, not an ARIA menu).
 * Desktop: brand · centred menu · theme + account, on a 1fr/auto/1fr grid so
 * the menu sits on the true centre line whatever the side widths.
 * The centre holds either plain links or section dropdowns; the right side
 * either Sign in / Sign up or the profile menu.
 * - with a mouse, section popovers open on hover (after a short intent delay)
 *   and close soon after the pointer leaves; a click keeps them open;
 * - on touch and keyboard they open on click; clicking the open trigger,
 *   clicking outside, Escape or tabbing away closes them; one at a time;
 * - ArrowDown on a trigger opens it and moves inside, arrows move between
 *   links inside, ArrowLeft/Right move between top-level items.
 */
export function MainNav({ data }: { data: NavData }) {
  const { labels, locale, menus, links, account } = data;
  const pathname = usePathname() ?? "";
  const [open, setOpen] = useState<OpenKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [panelLeft, setPanelLeft] = useState(EDGE);
  const [panelWidth, setPanelWidth] = useState(0);
  const headerRef = useRef<HTMLElement>(null);
  const triggers = useRef<Partial<Record<OpenKey, HTMLButtonElement | null>>>({});
  const panels = useRef<Partial<Record<OpenKey, HTMLDivElement | null>>>({});
  const focusOnOpen = useRef(false);
  const hoverTimer = useRef<number | undefined>(undefined);
  const lastPointer = useRef("");
  const uid = useId();
  const mobileId = `${uid}-mobile`;

  const section: MenuKey | null = pathname.startsWith(`/${locale}/school`)
    ? "school"
    : pathname.startsWith(`/${locale}/university`)
      ? "university"
      : null;

  const close = useCallback((returnFocus = false) => {
    setOpen((current) => {
      if (returnFocus && current) triggers.current[current]?.focus();
      return null;
    });
  }, []);

  // Centre an open section panel under its trigger, kept inside the viewport.
  const place = useCallback(() => {
    if (!open || open === "account") return;
    const trigger = triggers.current[open];
    if (!trigger) return;
    const vw = document.documentElement.clientWidth;
    const width = Math.min(PANEL_WIDTH[open], vw - EDGE * 2);
    const r = trigger.getBoundingClientRect();
    const left = r.left + r.width / 2 - width / 2;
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

  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  /* Hover (mouse only) --------------------------------------------------- */

  const hoverEnter = (key: MenuKey) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(hoverTimer.current);
    // Moving between open sections switches at once; a fresh open waits a beat.
    const delay = open && open !== "account" ? 0 : 90;
    hoverTimer.current = window.setTimeout(() => setOpen(key), delay);
  };

  const hoverLeave = (key: MenuKey) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setOpen((c) => (c === key ? null : c)), 200);
  };

  const onTriggerClick = (key: MenuKey) => (e: React.MouseEvent) => {
    window.clearTimeout(hoverTimer.current);
    if (e.detail !== 0 && lastPointer.current === "mouse") setOpen(key);
    else toggle(key);
  };

  const closeMobile = useCallback(() => setMobileOpen(false), []);
  const toggle = (key: OpenKey) => setOpen((current) => (current === key ? null : key));

  /* Keyboard ------------------------------------------------------------- */

  const moveTop = (from: HTMLElement, dir: 1 | -1) => {
    const items = Array.from(headerRef.current?.querySelectorAll<HTMLElement>("[data-nav-top]") ?? []);
    const i = items.indexOf(from);
    items[(i + dir + items.length) % items.length]?.focus();
  };

  const onTopKey = (e: React.KeyboardEvent<HTMLElement>, key?: OpenKey) => {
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
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE));
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    e.preventDefault();
    const next =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? items.length - 1
          : e.key === "ArrowDown" || e.key === "ArrowRight"
            ? Math.min(i + 1, items.length - 1)
            : i - 1;
    if (next < 0 && open) triggers.current[open]?.focus();
    else items[next]?.focus();
  };

  /** Tabbing out of an item (trigger + popover) closes it. */
  const onItemBlur = (e: React.FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(null);
  };

  /* Render --------------------------------------------------------------- */

  const sections: { key: MenuKey; label: string; marker?: React.ReactNode }[] = menus
    ? [
        { key: "school", label: labels.school },
        { key: "university", label: labels.university },
        {
          key: "olympiad",
          label: labels.olympiad,
          marker: <MedalIcon size={16} weight="fill" className="text-gold-deep" />,
        },
      ]
    : [];

  const panelFor = (key: MenuKey) => {
    if (!menus) return null;
    const onNavigate = () => setOpen(null);
    if (key === "school") return <SchoolPanel data={menus.school} labels={labels} onNavigate={onNavigate} />;
    if (key === "university") return <UniversityPanel data={menus.university} labels={labels} onNavigate={onNavigate} />;
    return <OlympiadPanel data={menus.olympiad} labels={labels} onNavigate={onNavigate} />;
  };

  return (
    <header
      ref={headerRef}
      className={cn(
        "sticky top-0 z-40 border-b transition-colors duration-200",
        open || mobileOpen ? "border-line bg-paper" : "border-line/80 bg-paper/85 backdrop-blur-xl backdrop-saturate-150",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:grid lg:h-[4.75rem] lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-4 lg:px-8">
        <Link
          href={data.homeHref}
          aria-label={`${data.instituteFull} — ${labels.home}`}
          data-nav-top
          onKeyDown={(e) => onTopKey(e)}
          className="mr-auto min-w-0 rounded-2xl lg:mr-0 lg:justify-self-start"
        >
          <Brand lines={data.institute} preload />
        </Link>

        {/* Desktop navigation — centred */}
        <nav aria-label={labels.main} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {links?.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <li key={link.key}>
                  <Link
                    href={link.href}
                    data-nav-top
                    aria-current={active ? "page" : undefined}
                    onKeyDown={(e) => onTopKey(e)}
                    className={cn(topItem, active ? itemActive : itemIdle)}
                  >
                    {link.title}
                  </Link>
                </li>
              );
            })}

            {sections.map(({ key, label, marker }) => {
              const expanded = open === key;
              const active = section === key;
              const panelId = `${uid}-${key}`;
              return (
                <li
                  key={key}
                  onBlur={onItemBlur}
                  onPointerEnter={hoverEnter(key)}
                  onPointerLeave={hoverLeave(key)}
                >
                  <button
                    ref={(el) => {
                      triggers.current[key] = el;
                    }}
                    type="button"
                    data-nav-top
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onPointerDown={(e) => {
                      lastPointer.current = e.pointerType;
                    }}
                    onClick={onTriggerClick(key)}
                    onKeyDown={(e) => onTopKey(e, key)}
                    className={cn(topItem, active ? itemActive : expanded ? itemOpen : itemIdle)}
                  >
                    {marker}
                    {label}
                    <CaretDownIcon
                      size={12}
                      weight="bold"
                      className={cn(
                        "transition-transform duration-300 ease-(--ease-out-quart)",
                        active ? "text-brand-ink/70" : "text-ink-3",
                        expanded && "rotate-180",
                      )}
                    />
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
                        className={cn(
                          "absolute top-[calc(100%+8px)] rounded-2xl bg-surface shadow-pop ring-1 ring-line",
                          // An invisible bridge over the gap, so the pointer can reach the panel.
                          "before:absolute before:inset-x-0 before:-top-3 before:h-3",
                          "p-3",
                        )}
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

        {/* Theme + account */}
        <div className="flex shrink-0 items-center gap-2 lg:justify-self-end">
          <ThemeToggle labels={labels.theme} className="mr-1 hidden sm:block" />
          <span aria-hidden="true" className="mx-0.5 hidden h-6 w-px bg-line lg:block" />

          {account ? (
            <div onBlur={onItemBlur}>
              <ProfileMenu
                account={account}
                label={labels.account}
                open={open === "account"}
                panelId={`${uid}-account`}
                onToggle={() => toggle("account")}
                onNavigate={() => setOpen(null)}
                triggerRef={(el) => {
                  triggers.current.account = el;
                }}
                panelRef={(el) => {
                  panels.current.account = el;
                }}
                onTriggerKeyDown={(e) => onTopKey(e, "account")}
                onPanelKeyDown={onPanelKey}
              />
            </div>
          ) : (
            <div className="hidden lg:block">
              <AccountActions labels={labels} locale={locale} />
            </div>
          )}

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

      <MobileNav id={mobileId} data={data} open={mobileOpen} onClose={closeMobile} activeSection={section} />
    </header>
  );
}
