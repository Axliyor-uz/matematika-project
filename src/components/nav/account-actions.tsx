"use client";

import { useEffect, useId, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Sign in / Register. Accounts do not exist yet, so the buttons are
 * `aria-disabled` and explain that on hover, focus and tap instead of
 * leading nowhere.
 */
function SoonButton({
  children,
  note,
  className,
  wrapperClassName,
  align = "end",
}: {
  children: string;
  note: string;
  className?: string;
  wrapperClassName?: string;
  align?: "start" | "end";
}) {
  const id = useId();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!shown) return;
    const t = setTimeout(() => setShown(false), 2400);
    return () => clearTimeout(t);
  }, [shown]);

  return (
    <span className={cn("group/soon relative inline-flex", wrapperClassName)}>
      <button
        type="button"
        aria-disabled="true"
        aria-describedby={id}
        onClick={() => setShown(true)}
        onBlur={() => setShown(false)}
        className={cn("inline-flex h-10 items-center justify-center rounded-full px-4 text-[15px] font-semibold whitespace-nowrap transition-colors", className)}
      >
        {children}
      </button>
      <span
        id={id}
        role="tooltip"
        className={cn(
          "pointer-events-none absolute top-[calc(100%+8px)] z-50 w-max max-w-60 rounded-lg bg-ink px-3 py-2 text-[13px] leading-snug font-medium text-white opacity-0 shadow-pop transition-[opacity,translate] duration-200",
          "translate-y-1 group-hover/soon:translate-y-0 group-hover/soon:opacity-100 group-has-focus-visible/soon:translate-y-0 group-has-focus-visible/soon:opacity-100",
          align === "end" ? "right-0" : "left-0",
          shown && "translate-y-0 opacity-100",
        )}
      >
        {note}
      </span>
    </span>
  );
}

export function AccountActions({
  labels,
  layout = "row",
}: {
  labels: { signIn: string; register: string; accountSoon: string };
  layout?: "row" | "stack";
}) {
  const stack = layout === "stack";
  return (
    <div className={cn(stack ? "grid grid-cols-2 gap-2" : "flex items-center gap-1")}>
      <SoonButton
        note={labels.accountSoon}
        align={stack ? "start" : "end"}
        className={cn("text-ink hover:bg-sunken", stack && "h-12 w-full ring-1 ring-line-strong")}
      >
        {labels.signIn}
      </SoonButton>
      <SoonButton
        note={labels.accountSoon}
        wrapperClassName={stack ? undefined : "hidden xl:inline-flex"}
        className={cn("bg-brand text-white hover:bg-brand-hover active:bg-brand-active", stack && "h-12 w-full")}
      >
        {labels.register}
      </SoonButton>
    </div>
  );
}
