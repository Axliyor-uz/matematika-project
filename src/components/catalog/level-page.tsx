import Link from "next/link";
import { ArrowLeftIcon } from "@phosphor-icons/react/ssr";

/**
 * Shared shell for level pages: back link + content.
 * Pass `title` to render a visually hidden <h1> when the page has no visible one.
 */
export function LevelPage({
  title,
  back,
  children,
}: {
  title?: string;
  back: { href: string; label: string };
  children?: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6 sm:pt-10 sm:pb-24">
      <Link
        href={back.href}
        className="group inline-flex h-10 items-center gap-2 rounded-full pr-4 pl-3 text-sm font-medium text-ink-2 ring-1 ring-line transition-colors hover:bg-surface hover:text-ink"
      >
        <ArrowLeftIcon
          size={16}
          weight="bold"
          className="transition-transform duration-300 ease-(--ease-spring) group-hover:-translate-x-0.5"
        />
        {back.label}
      </Link>
      {title && <h1 className="sr-only">{title}</h1>}
      {children && <div className="mt-6 sm:mt-8">{children}</div>}
    </div>
  );
}
