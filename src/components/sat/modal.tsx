"use client";

import { useEffect, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A small centred dialog over a dimmed page. Escape or a click outside closes it. */
export function Modal({
  open,
  onClose,
  title,
  children,
  actions,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[70] grid animate-in place-items-center bg-ink/35 p-4 backdrop-blur-[2px] duration-150 fade-in-0"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "w-full max-w-md animate-in rounded-[1.5rem] bg-surface p-6 shadow-pop ring-1 ring-line duration-200 zoom-in-95 fade-in-0",
          className,
        )}
      >
        <h2 className="text-lg font-semibold tracking-tight text-ink">{title}</h2>
        {children && <div className="mt-2 text-[15px] leading-relaxed text-ink-2">{children}</div>}
        {actions && <div className="mt-6 flex flex-wrap justify-end gap-2">{actions}</div>}
      </div>
    </div>
  );
}

const base =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold transition-[background-color,box-shadow,translate] active:translate-y-px disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export const pillButton = {
  primary: cn(base, "bg-brand text-on-brand hover:bg-brand-hover"),
  dark: cn(base, "bg-ink text-paper hover:bg-ink/85"),
  soft: cn(base, "bg-surface text-ink ring-1 ring-line-strong hover:bg-sunken"),
  danger: cn(base, "bg-bad-soft text-bad-ink hover:bg-bad/15"),
};
