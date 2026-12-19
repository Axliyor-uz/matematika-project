"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRightIcon, CaretDownIcon, MedalIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { ThemeToggle } from "../theme";
import { AccountActions } from "./account-actions";
import { GradeTile, SoonTag } from "./nav-panels";
import { bandMark, unitOf } from "./shared";
import type { MenuKey, NavData } from "./types";

/**
 * Phone & tablet navigation: a full-height sheet under the header with an
 * accordion per section. The page behind is inert and does not scroll.
 */
export function MobileNav({
  id,
  data,
  open,
  onClose,
  activeSection,
}: {
  id: string;
  data: NavData;
  open: boolean;
  onClose: () => void;
  activeSection: MenuKey | null;
}) {
  const { labels, menus, links, account } = data;
  const pathname = usePathname() ?? "";
  const [section, setSection] = useState<MenuKey | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const main = document.getElementById("main");
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    if (main) main.inert = true;
    requestAnimationFrame(() => sheetRef.current?.querySelector<HTMLElement>("button, a")?.focus());
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    // Close if the viewport grows into the desktop layout.
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMq = () => mq.matches && onClose();
    mq.addEventListener("change", onMq);
    return () => {
      root.style.overflow = prevOverflow;
      if (main) main.inert = false;
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open, onClose]);

  const toggle = (key: MenuKey) => setSection((s) => (s === key ? null : key));

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={sheetRef}
          id={id}
          key="sheet"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: [0.25, 1, 0.5, 1] }}
          className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto overscroll-contain border-t border-line bg-paper lg:hidden"
        >
          <div className="mx-auto flex min-h-full max-w-2xl flex-col px-4 pt-2 pb-8 sm:px-6">

            <nav aria-label={labels.main}>
              <ul className="divide-y divide-line border-b border-line">

                {links?.map((link) => {
                  const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
                  return (
                    <li key={link.key}>
                      <Link
                        href={link.href}
                        onClick={onClose}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex h-14 items-center justify-between text-[17px] font-semibold tracking-tight",
                          active && "text-brand",
                        )}
                      >
                        <span className="flex items-center gap-2">
                          {link.title}
                          {active && <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />}
                        </span>
                        <ArrowRightIcon size={16} weight="bold" className={active ? "text-brand" : "text-ink-3"} />
                      </Link>
                    </li>
                  );
                })}

                {menus && (
                  <>
                  <Section
                    label={labels.school}
                    open={section === "school"}
                    onToggle={() => toggle("school")}
                    active={activeSection === "school"}
                  >
                    <div className="grid gap-5 pb-5">
                      {menus.school.groups.map((group) => (
                        <div key={group.band}>
                          <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                            <span aria-hidden="true" className={cn("h-[3px] w-4 rounded-full", bandMark[group.band])} />
                            {group.title}
                            <span className="font-medium text-ink-3">· {group.range}</span>
                          </p>
                          <ul className="mt-2.5 grid grid-cols-5 gap-2 sm:grid-cols-6">
                            {group.grades.map((grade) => (
                              <li key={grade.n}>
                                <GradeTile grade={grade} unit={unitOf(grade.label, grade.n)} onNavigate={onClose} size="sm" />
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                      <div className="flex items-center justify-between">
                        <p className="flex items-center gap-2 text-xs font-medium text-ink-3">
                          <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
                          {menus.school.available}
                        </p>
                        <SheetLink href={menus.school.all.href} onClick={onClose}>
                          {menus.school.all.title}
                        </SheetLink>
                      </div>
                    </div>
                  </Section>

                  <Section
                    label={labels.university}
                    open={section === "university"}
                    onToggle={() => toggle("university")}
                    active={activeSection === "university"}
                  >
                    <div className="pb-5">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-[13px] text-ink-2">{menus.university.intro}</p>
                        <SoonTag>{menus.university.status}</SoonTag>
                      </div>
                      <ul className="mt-3 grid gap-1">
                        {menus.university.items.map((item) => (
                          <li key={item.key}>
                            <Link href={item.href} onClick={onClose} className="block rounded-xl bg-surface p-3 ring-1 ring-line">
                              <span className="block text-[15px] font-semibold">{item.title}</span>
                              <span className="mt-0.5 block text-[13px] text-ink-3">{item.text}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3 flex justify-end">
                        <SheetLink href={menus.university.all.href} onClick={onClose}>
                          {menus.university.all.title}
                        </SheetLink>
                      </div>
                    </div>
                  </Section>

                  <Section
                    label={labels.olympiad}
                    open={section === "olympiad"}
                    onToggle={() => toggle("olympiad")}
                    marker={<MedalIcon size={18} weight="fill" className="text-gold-deep" />}
                    active={false}
                  >
                    <div className="pb-5">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-[13px] text-ink-2">{menus.olympiad.text}</p>
                        <SoonTag>{menus.olympiad.status}</SoonTag>
                      </div>
                      <ul className="mt-3 grid gap-1 sm:grid-cols-2">
                        {menus.olympiad.items.map((item) => (
                          <li key={item.key}>
                            <Link href={item.href} onClick={onClose} className="flex h-full flex-col rounded-xl bg-surface p-3 ring-1 ring-line">
                              <span className="text-[15px] font-semibold">{item.title}</span>
                              <span className="mt-0.5 text-[13px] text-ink-3">{item.text}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3 flex justify-end">
                        <SheetLink href={menus.olympiad.about.href} onClick={onClose}>
                          {menus.olympiad.about.title}
                        </SheetLink>
                      </div>
                    </div>
                  </Section>
                  </>
                )}
              </ul>
            </nav>

            {!account && (
              <div className="mt-6">
                <AccountActions labels={labels} locale={data.locale} layout="stack" onNavigate={onClose} />
              </div>
            )}

            <div className="mt-auto flex items-center justify-between gap-4 pt-8">
              <span className="text-sm font-medium text-ink-2">{labels.theme.label}</span>
              <ThemeToggle labels={labels.theme} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Section({
  label,
  open,
  onToggle,
  active,
  marker,
  children,
}: {
  label: string;
  open: boolean;
  onToggle: () => void;
  active?: boolean;
  marker?: React.ReactNode;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className="flex h-14 w-full items-center justify-between text-left text-[17px] font-semibold tracking-tight"
      >
        <span className="flex items-center gap-2">
          {label}
          {marker}
          {active && <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />}
        </span>
        <CaretDownIcon
          size={16}
          weight="bold"
          className={cn("text-ink-3 transition-transform duration-300", open && "rotate-180")}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.25, 1, 0.5, 1] }}
            className="overflow-hidden"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

function SheetLink({ href, onClick, children }: { href: string; onClick: () => void; children: string }) {
  return (
    <Link href={href} onClick={onClick} className="inline-flex h-9 items-center gap-1.5 text-sm font-semibold text-brand">
      {children}
      <ArrowRightIcon size={14} weight="bold" />
    </Link>
  );
}
