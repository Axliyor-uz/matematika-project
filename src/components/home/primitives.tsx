import Link from "next/link";
import { ArrowRightIcon, ClockIcon } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/cn";
import { pill } from "@/lib/pill";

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
        pill.base,
        pill.lg,
        pill.primary,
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
        pill.base,
        pill.lg,
        pill.secondary,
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

/** Small "coming soon" tag, shared by cards that have no page yet. */
export function SoonTag({ children, className }: { children: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full bg-sunken px-3 py-1.5 text-xs font-semibold text-ink-3",
        className,
      )}
    >
      <ClockIcon aria-hidden="true" size={14} weight="bold" />
      {children}
    </span>
  );
}
