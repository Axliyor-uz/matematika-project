"use client";

import { locales, localeNames, type Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";

/** UZ · RU · EN, as a small segmented control. */
export function LangSwitch({
  value,
  onChange,
  label,
  className,
}: {
  value: Locale;
  onChange: (lang: Locale) => void;
  label: string;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex shrink-0 rounded-full bg-sunken p-1 ring-1 ring-line", className)}>
      {locales.map((l) => (
        <button
          key={l}
          type="button"
          role="radio"
          aria-checked={value === l}
          title={localeNames[l].native}
          onClick={() => onChange(l)}
          className={cn(
            "h-8 rounded-full px-3 text-[13px] font-semibold tracking-wide transition-colors",
            value === l ? "bg-surface text-ink shadow-card" : "text-ink-3 hover:text-ink",
          )}
        >
          {localeNames[l].short}
        </button>
      ))}
    </div>
  );
}
