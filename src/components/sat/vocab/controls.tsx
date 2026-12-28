"use client";

import { cn } from "@/lib/cn";

/** How far something is, from 0 to 1. The number is always written next to it. */
export function Bar({ part, className }: { part: number; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("h-2 overflow-hidden rounded-full bg-ink/10", className)}>
      <div className="h-full rounded-full bg-brand" style={{ width: `${Math.round(100 * part)}%` }} />
    </div>
  );
}

/** A few choices in one row. */
export function Choice<T extends string | number>({
  label,
  quiet = false,
  value,
  options,
  onChange,
}: {
  label: string;
  /** The options explain themselves: the label is only for screen readers. */
  quiet?: boolean;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div>
      {!quiet && <p className="mb-1.5 text-[13px] font-semibold text-ink-3">{label}</p>}
      <div className="flex rounded-full bg-sunken p-1" role="radiogroup" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={value === option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              "h-10 flex-1 rounded-full px-3 text-sm font-semibold whitespace-nowrap transition-colors",
              value === option.value ? "bg-surface text-ink shadow-card" : "text-ink-3 hover:text-ink",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Something that is on or off. */
export function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="inline-flex min-h-11 items-center gap-2.5 rounded-full text-sm font-semibold text-ink-2 hover:text-ink"
    >
      <span aria-hidden="true" className={cn("flex h-6 w-10 shrink-0 rounded-full p-0.5 transition-colors", on ? "bg-brand" : "bg-ink/20")}>
        <span className={cn("size-5 rounded-full bg-white shadow-card transition-transform motion-reduce:transition-none", on && "translate-x-4")} />
      </span>
      {label}
    </button>
  );
}
