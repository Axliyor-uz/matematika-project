"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CaretDownIcon, CheckIcon, GlobeSimpleIcon } from "@phosphor-icons/react";
import { LOCALE_COOKIE, localeNames, locales, type Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";

function useLocaleHref() {
  const pathname = usePathname() ?? "/";
  return (locale: Locale) => {
    const parts = pathname.split("/");
    parts[1] = locale;
    return parts.join("/") || `/${locale}`;
  };
}

function remember(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

/**
 * Language switcher.
 * - "auto" (default): segmented control from `sm`, compact dropdown below it.
 * - "compact": always the dropdown (dense headers).
 * - "inline": always the full-width segmented control (mobile menu sheet).
 */
export function LocaleSwitcher({
  current,
  label,
  variant = "auto",
}: {
  current: Locale;
  label: string;
  variant?: "auto" | "compact" | "inline";
}) {
  const hrefFor = useLocaleHref();

  if (variant === "compact") {
    return <MobileLocaleMenu current={current} label={label} hrefFor={hrefFor} always />;
  }

  return (
    <>
      {/* Tablet & desktop: segmented control with a sliding indicator */}
      <nav
        aria-label={label}
        className={cn(
          "items-center rounded-full bg-surface p-1 ring-1 ring-line",
          variant === "inline" ? "flex w-full *:flex-1" : "hidden sm:flex",
        )}
      >
        {locales.map((locale) => {
          const active = locale === current;
          return (
            <Link
              key={locale}
              href={hrefFor(locale)}
              hrefLang={locale}
              lang={locale}
              title={localeNames[locale].native}
              aria-current={active ? "true" : undefined}
              onClick={() => remember(locale)}
              className={cn(
                "relative inline-flex h-8 min-w-11 items-center justify-center rounded-full px-3 text-xs font-semibold tracking-wide transition-colors",
                active ? "text-white" : "text-ink-2 hover:text-ink",
              )}
            >
              {active && (
                <motion.span
                  layoutId={`locale-pill-${variant}`}
                  className="absolute inset-0 rounded-full bg-ink"
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              )}
              <span className="relative">{localeNames[locale].short}</span>
            </Link>
          );
        })}
      </nav>

      {/* Mobile: compact dropdown */}
      {variant === "auto" && <MobileLocaleMenu current={current} label={label} hrefFor={hrefFor} />}
    </>
  );
}

function MobileLocaleMenu({
  current,
  label,
  hrefFor,
  always = false,
}: {
  current: Locale;
  label: string;
  hrefFor: (l: Locale) => string;
  /** Show at every width (otherwise only below `sm`). */
  always?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className={cn("relative", !always && "sm:hidden")}>
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-10 items-center gap-1.5 rounded-full bg-surface pr-3 pl-2.5 text-sm font-semibold ring-1 ring-line active:scale-95 transition-transform"
      >
        <GlobeSimpleIcon size={18} weight="regular" className="text-ink-2" />
        {localeNames[current].short}
        <CaretDownIcon
          size={12}
          weight="bold"
          className={cn("text-ink-3 transition-transform duration-300", open && "rotate-180")}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 520, damping: 34 }}
            className="absolute right-0 top-12 z-50 w-48 origin-top-right rounded-2xl bg-surface p-1.5 shadow-card-hover ring-1 ring-line"
          >
            {locales.map((locale) => (
              <li key={locale} role="none">
                <Link
                  role="menuitem"
                  href={hrefFor(locale)}
                  hrefLang={locale}
                  lang={locale}
                  onClick={() => {
                    remember(locale);
                    setOpen(false);
                  }}
                  className="flex h-11 items-center justify-between rounded-xl px-3 text-[15px] hover:bg-sunken focus-visible:bg-sunken"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-6 text-xs font-semibold text-ink-3">
                      {localeNames[locale].short}
                    </span>
                    {localeNames[locale].native}
                  </span>
                  {locale === current && (
                    <CheckIcon size={16} weight="bold" className="text-brand" />
                  )}
                </Link>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
