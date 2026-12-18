"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRightIcon, MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import type { NavData, SearchItem } from "./types";

/**
 * Lower-case, strip accents and every Uzbek apostrophe variant, so
 * "bog'cha", "bogʻcha" and "bogcha" all match "Bogʻcha".
 */
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[ʻʼ'‘’`]/g, "")
    .replace(/ё/g, "е");

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Numbers match whole numbers only: "1" and "1-sinf" find grade 1, not 10 or 11.
 * Other words match anywhere.
 */
const matches = (hay: string, token: string) => {
  if (!/^\d/.test(token)) return hay.includes(token);
  const tail = /^\d+$/.test(token) ? "(\\D|$)" : "";
  return new RegExp(`(^|\\D)${escapeRe(token)}${tail}`).test(hay);
};

const GROUPS: SearchItem["group"][] = ["topics", "grades", "levels"];

function useResults(items: SearchItem[], query: string) {
  return useMemo(() => {
    const tokens = norm(query).split(/\s+/).filter(Boolean);
    let list: SearchItem[];
    if (!tokens.length) {
      // Nothing typed yet: suggest what actually has content.
      list = items.filter((i) => i.suggested);
    } else {
      list = items
        .map((item) => {
          const title = norm(item.title);
          // A grade's meta is its topic count ("5 topics") — not something to match on.
          const hay = `${title} ${item.group === "grades" ? "" : norm(item.meta)} ${norm(item.keywords)}`;
          if (!tokens.every((t) => matches(hay, t))) return null;
          const score = title.startsWith(tokens[0]) ? 0 : title.includes(tokens[0]) ? 1 : 2;
          return { item, score };
        })
        .filter((x): x is { item: SearchItem; score: number } => !!x)
        .sort((a, b) => a.score - b.score)
        .map((x) => x.item);
    }
    return GROUPS.map((group) => ({ group, items: list.filter((i) => i.group === group).slice(0, 6) })).filter(
      (g) => g.items.length,
    );
  }, [items, query]);
}

export function SearchDialog({
  open,
  onClose,
  search,
  closeLabel,
}: {
  open: boolean;
  onClose: () => void;
  search: NavData["search"];
  closeLabel: string;
}) {
  const router = useRouter();
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const groups = useResults(search.items, query);
  const flat = groups.flatMap((g) => g.items);
  const current = Math.min(active, Math.max(flat.length - 1, 0));

  // Focus the field on open; give focus back to whatever opened the dialog on close.
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      root.style.overflow = prevOverflow;
      opener?.focus?.();
    };
  }, [open]);

  // Keep the highlighted option in view.
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${current}"]`)?.scrollIntoView({ block: "nearest" });
  }, [current]);

  const close = () => {
    setQuery("");
    setActive(0);
    onClose();
  };

  const go = (item: SearchItem | undefined) => {
    if (!item) return;
    router.push(item.href);
    close();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((current + 1) % Math.max(flat.length, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((current - 1 + flat.length) % Math.max(flat.length, 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(flat[current]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === "Tab") {
      // The field is the only stop in the dialog; options are reached with the arrows.
      e.preventDefault();
    }
  };

  // Index of each group's first option in the flat (keyboard) order.
  const offsets = groups.map((_, gi) => groups.slice(0, gi).reduce((n, g) => n + g.items.length, 0));

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="search"
          className="fixed inset-0 z-[60] flex items-start justify-center px-3 pt-[min(14vh,7rem)] sm:px-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
        >
          <div aria-hidden="true" className="absolute inset-0 bg-ink/25 backdrop-blur-[2px]" onClick={close} />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={search.placeholder}
            onKeyDown={onKeyDown}
            initial={{ opacity: 0, y: -8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.99 }}
            transition={{ duration: 0.2, ease: [0.25, 1, 0.5, 1] }}
            className="relative flex max-h-[min(34rem,calc(100dvh-8rem))] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-surface shadow-pop ring-1 ring-line"
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <MagnifyingGlassIcon size={20} className="shrink-0 text-ink-3" />
              <input
                ref={inputRef}
                type="search"
                role="combobox"
                aria-expanded="true"
                aria-controls={`${id}-list`}
                aria-activedescendant={flat.length ? `${id}-opt-${current}` : undefined}
                aria-autocomplete="list"
                autoComplete="off"
                spellCheck={false}
                placeholder={search.placeholder}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                className="h-14 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-3 [&::-webkit-search-cancel-button]:hidden"
              />
              <button
                type="button"
                onClick={close}
                aria-label={closeLabel}
                className="grid size-8 shrink-0 place-items-center rounded-lg text-ink-3 transition-colors hover:bg-sunken hover:text-ink"
              >
                <XIcon size={16} weight="bold" />
              </button>
            </div>

            <div ref={listRef} id={`${id}-list`} role="listbox" aria-label={search.placeholder} className="flex-1 overflow-y-auto overscroll-contain p-2">
              {!query && <p className="px-3 pt-2 pb-1 text-[13px] text-ink-3">{search.hint}</p>}

              {groups.length === 0 && (
                <p className="px-3 py-10 text-center text-sm text-ink-3">{search.empty}</p>
              )}

              {groups.map(({ group, items }, gi) => (
                <div key={group} role="group" aria-labelledby={`${id}-g-${group}`} className="pt-2">
                  <p id={`${id}-g-${group}`} className="px-3 pb-1 text-xs font-semibold text-ink-3">
                    {search.groups[group]}
                  </p>
                  {items.map((item, ii) => {
                    const i = offsets[gi] + ii;
                    const selected = i === current;
                    return (
                      <Link
                        key={item.id}
                        id={`${id}-opt-${i}`}
                        data-index={i}
                        role="option"
                        aria-selected={selected}
                        tabIndex={-1}
                        href={item.href}
                        onClick={close}
                        onMouseMove={() => setActive(i)}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors",
                          selected ? "bg-brand-tint" : "hover:bg-sunken",
                        )}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-medium text-ink">{item.title}</span>
                          <span className="block truncate text-[13px] text-ink-3">{item.meta}</span>
                        </span>
                        <ArrowRightIcon
                          size={16}
                          weight="bold"
                          className={cn("shrink-0 text-brand transition-opacity", selected ? "opacity-100" : "opacity-0")}
                        />
                      </Link>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="hidden items-center gap-4 border-t border-line px-4 py-2.5 text-xs text-ink-3 sm:flex">
              <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd>{search.keys.move}</span>
              <span className="flex items-center gap-1.5"><Kbd>Enter</Kbd>{search.keys.open}</span>
              <span className="flex items-center gap-1.5"><Kbd>Esc</Kbd>{search.keys.close}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Kbd({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-surface px-1.5 font-sans text-[11px] font-semibold text-ink-2 ring-1 ring-line-strong",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
