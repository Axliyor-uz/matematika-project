import Link from "next/link";
import { Fragment } from "react";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/cn";

/** Page width shared by the header and every homepage section. */
export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}

/** Small label above a section title. */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-center gap-2 text-eyebrow text-brand", className)}>
      <span aria-hidden="true" className="h-px w-5 bg-current" />
      {children}
    </p>
  );
}

/** Section heading block: eyebrow, title and an optional lead paragraph. */
export function SectionHeader({
  id,
  eyebrow,
  title,
  text,
  className,
}: {
  id: string;
  eyebrow: string;
  title: string;
  text?: string;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-x-12 gap-y-4 lg:grid-cols-[1.1fr_1fr] lg:items-end", className)}>
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 id={id} className="mt-4 text-title text-balance text-ink">
          {title}
        </h2>
      </div>
      {text && <p className="max-w-xl text-lead text-pretty text-ink-2 lg:justify-self-end">{text}</p>}
    </div>
  );
}

type ButtonProps = { href: string; children: React.ReactNode; className?: string; arrow?: boolean };

export function PrimaryButton({ href, children, className, arrow = true }: ButtonProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 text-[15px] font-semibold text-white shadow-[0_1px_0_rgb(255_255_255/0.15)_inset,0_6px_16px_-8px_rgb(23_107_85/0.6)] transition-[background-color,transform] duration-200 hover:bg-brand-hover active:scale-[0.98] active:bg-brand-active",
        className,
      )}
    >
      {children}
      {arrow && (
        <ArrowRightIcon
          size={16}
          weight="bold"
          className="transition-transform duration-300 ease-(--ease-spring) group-hover:translate-x-0.5"
        />
      )}
    </Link>
  );
}

export function SecondaryButton({ href, children, className }: ButtonProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-surface px-6 text-[15px] font-semibold text-ink ring-1 ring-line-strong transition-[background-color,box-shadow,transform] duration-200 hover:bg-sunken active:scale-[0.98]",
        className,
      )}
    >
      {children}
    </Link>
  );
}

/** Text link with an arrow, for "Open section" style actions. */
export function ArrowLink({ href, children, className }: ButtonProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-1.5 text-[15px] font-semibold text-brand transition-colors hover:text-brand-hover",
        className,
      )}
    >
      {children}
      <ArrowRightIcon
        size={15}
        weight="bold"
        className="transition-transform duration-300 ease-(--ease-spring) group-hover:translate-x-0.5"
      />
    </Link>
  );
}

/** Renders "*marked*" words of a headline with a gold underline. */
export function Marked({ children }: { children: string }) {
  return children.split("*").map((part, i) =>
    i % 2 ? (
      <span
        key={i}
        className="underline decoration-gold decoration-[0.11em] underline-offset-[0.14em] [text-decoration-skip-ink:none]"
      >
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}
