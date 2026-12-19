import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import type { Band } from "@/content/education";
import { Breadcrumbs } from "@/components/catalog/page-hero";
import { cn } from "@/lib/cn";
import { bandTheme } from "./band-theme";
import { SoonButton } from "./soon-toast";

type Crumb = { label: string; href?: string };

/** Header band for a grade or topic page, in the stage's colour, with a drawing on the right. */
export function BandHero({
  band,
  crumbs,
  crumbsLabel,
  eyebrow,
  title,
  text,
  chips,
  aside,
  actions,
  children,
}: {
  band: Band;
  crumbs: Crumb[];
  crumbsLabel: string;
  eyebrow: string;
  title: string;
  text?: string;
  chips?: string[];
  aside?: ReactNode;
  /** Controls under the title, e.g. a search box. */
  actions?: ReactNode;
  children?: ReactNode;
}) {
  const theme = bandTheme[band];
  return (
    <section
      className={cn(
        "relative isolate overflow-hidden rounded-[1.75rem] ring-1 ring-line",
        theme.wash,
      )}
    >
      <span
        aria-hidden="true"
        className="bg-plot absolute inset-0 -z-10 opacity-50 [mask-image:linear-gradient(100deg,transparent_35%,black)]"
      />
      <span
        aria-hidden="true"
        className={cn(
          "absolute -top-24 -right-16 -z-10 size-72 rounded-full blur-3xl",
          theme.glow,
        )}
      />
      <div className="grid items-center gap-6 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_auto] lg:p-10">
        <div className="min-w-0 animate-rise motion-reduce:animate-none">
          <Breadcrumbs items={crumbs} label={crumbsLabel} />
          <p className={cn("mt-6 text-sm font-semibold", theme.text)}>
            {eyebrow}
          </p>
          <h1 className="mt-1.5 text-[clamp(1.9rem,1.4rem+1.8vw,2.85rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance text-ink">
            {title}
          </h1>
          {text && (
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-pretty text-ink-2 sm:text-base">
              {text}
            </p>
          )}
          {chips && chips.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {chips.map((chip) => (
                <li
                  key={chip}
                  className="inline-flex h-8 items-center rounded-full bg-surface/85 px-3.5 text-[13px] font-semibold text-ink-2 ring-1 ring-line backdrop-blur-sm"
                >
                  {chip}
                </li>
              ))}
            </ul>
          )}
          {actions && <div className="mt-6">{actions}</div>}
        </div>
        {aside && (
          <div className="mx-auto w-32 animate-rise [animation-delay:120ms] motion-reduce:animate-none sm:w-48 md:mx-0 lg:w-64">
            {aside}
          </div>
        )}
      </div>
      {children && (
        <div className="border-t border-line/70 bg-surface/60 px-6 py-5 backdrop-blur-sm sm:px-8 lg:px-10">
          {children}
        </div>
      )}
    </section>
  );
}

/** One material of a topic as a card: step, drawing, title, what it holds and "Open".
 *  A material that is not made yet looks the same and answers with a "coming soon" notice. */
export function MaterialCard({
  band,
  step,
  art,
  title,
  meta,
  text,
  href,
  open,
  wide,
  delay = 0,
}: {
  band: Band;
  step: string;
  art: ReactNode;
  title: string;
  meta?: string;
  text: string;
  href?: string;
  open: string;
  wide?: boolean;
  delay?: number;
}) {
  const theme = bandTheme[band];

  const body = (
    <>
      <div
        className={cn(
          "relative overflow-hidden rounded-[1.25rem]",
          theme.soft,
          wide && "sm:w-[46%] sm:shrink-0",
        )}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_10%,var(--color-surface),transparent_75%)] opacity-70"
        />
        <span
          className={cn(
            "absolute top-3 left-3 z-10 rounded-full bg-surface/90 px-2.5 py-1 text-xs font-bold shadow-[0_1px_2px_rgb(0_0_0/0.06)]",
            theme.ink,
          )}
        >
          {step}
        </span>
        <div className="relative px-5 pt-9 pb-2">{art}</div>
      </div>
      <div
        className={cn(
          "flex flex-1 flex-col px-3 pt-4 pb-3",
          wide && "sm:justify-center sm:px-6",
        )}
      >
        {meta && (
          <p className={cn("text-[13px] font-semibold", theme.text)}>{meta}</p>
        )}
        <h2 className="mt-1 text-[1.3rem] leading-tight font-semibold tracking-[-0.02em] text-ink">
          {title}
        </h2>
        <p className="mt-1.5 text-[15px] leading-relaxed text-pretty text-ink-2">
          {text}
        </p>
        <div className="mt-auto pt-4">
          <span
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-[filter] group-hover:brightness-95",
              theme.solid,
            )}
          >
            {open}
            <ArrowRightIcon
              size={15}
              weight="bold"
              className="transition-transform duration-300 group-hover:translate-x-0.5"
            />
          </span>
        </div>
      </div>
    </>
  );

  const card = cn(
    "group flex h-full w-full flex-col gap-1 rounded-[1.75rem] bg-surface p-2.5 shadow-card ring-1 ring-line transition-[box-shadow,translate] duration-300 ease-(--ease-out-quart) hover:-translate-y-1 hover:shadow-card-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand motion-reduce:transition-none",
    wide && "sm:flex-row",
  );
  return (
    <li
      className={cn(
        "animate-rise motion-reduce:animate-none",
        wide ? "lg:col-span-3" : "lg:col-span-2",
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      {href ? (
        <Link href={href} className={card}>
          {body}
        </Link>
      ) : (
        <SoonButton name={title} className={card}>
          {body}
        </SoonButton>
      )}
    </li>
  );
}
