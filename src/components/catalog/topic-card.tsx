import Link from "next/link";
import {
  ArrowCounterClockwiseIcon,
  ArrowUpRightIcon,
  LightbulbIcon,
} from "@phosphor-icons/react/ssr";
import type { Lesson } from "@/content/topics";
import { cn } from "@/lib/cn";

/** One colour per chapter, cycling through the site palette. */
export const chapterAccents = [
  { badge: "bg-sky", text: "text-sky", soft: "bg-sky/10", tint: "bg-surface bg-linear-to-br from-sky/14 to-sky/3", ring: "ring-sky/45 hover:ring-sky/80" },
  { badge: "bg-coral", text: "text-coral", soft: "bg-coral/10", tint: "bg-surface bg-linear-to-br from-coral/14 to-coral/3", ring: "ring-coral/45 hover:ring-coral/80" },
  { badge: "bg-school", text: "text-school", soft: "bg-school/10", tint: "bg-surface bg-linear-to-br from-school/14 to-school/3", ring: "ring-school/45 hover:ring-school/80" },
  { badge: "bg-warm", text: "text-warm", soft: "bg-warm/12", tint: "bg-surface bg-linear-to-br from-warm/14 to-warm/3", ring: "ring-warm/45 hover:ring-warm/80" },
];

type Accent = (typeof chapterAccents)[number];

/**
 * A topic card. Phone: one compact row (badge · title · arrow).
 * Tablet/desktop: a tile with the badge and arrow on top, title below.
 * Pass `href` once the topic page exists — the card becomes a link.
 */
export function TopicCard({
  title,
  number,
  kind,
  accent,
  href,
  delay = 0,
}: {
  title: string;
  number: number;
  kind?: Lesson["kind"];
  accent: Accent;
  href?: string;
  delay?: number;
}) {
  const isProblem = kind === "problem";
  const Icon = kind === "review" ? ArrowCounterClockwiseIcon : LightbulbIcon;

  const body = (
    <>
      {/* Badge: lesson number, or an icon for review / problem tasks */}
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-xl text-sm font-bold tabular-nums transition-transform duration-300 ease-(--ease-spring) group-hover:scale-105",
          isProblem ? cn(accent.badge, "text-white") : cn(accent.soft, accent.text),
        )}
      >
        {kind ? <Icon size={19} weight="bold" aria-hidden="true" /> : number}
      </span>

      <h3
        className={cn(
          "min-w-0 flex-1 text-[15px] leading-snug font-medium text-pretty sm:col-span-2 sm:row-start-2 sm:self-end sm:text-base",
          kind === "review" ? "text-ink-2" : "text-ink",
        )}
      >
        {title}
      </h3>

      {/* Only topics that open get the arrow — what you can press is obvious */}
      {href && (
        <span
          aria-hidden="true"
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-full text-white transition-transform duration-300 ease-(--ease-spring) group-hover:scale-110 group-hover:rotate-12 sm:col-start-2 sm:row-start-1",
            accent.badge,
          )}
        >
          <ArrowUpRightIcon size={16} weight="bold" />
        </span>
      )}
    </>
  );

  const className = cn(
    "group flex h-full items-center gap-4 rounded-2xl p-3.5 pr-3 ring-1 ring-line shadow-card",
    "sm:grid sm:min-h-36 sm:grid-cols-[1fr_auto] sm:grid-rows-[auto_1fr] sm:items-start sm:gap-x-3 sm:gap-y-5 sm:p-5",
    isProblem ? accent.tint : "bg-surface",
    href && "transition-[translate,box-shadow] duration-400 ease-(--ease-out-quart) hover:-translate-y-0.5 hover:shadow-card-hover ring-2",
    href && accent.ring,
  );

  return (
    <li className="animate-rise motion-reduce:animate-none" style={{ animationDelay: `${delay}ms` }}>
      {href ? (
        <Link href={href} className={className}>
          {body}
        </Link>
      ) : (
        <div className={className}>{body}</div>
      )}
    </li>
  );
}
