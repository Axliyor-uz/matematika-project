import Link from "next/link";
import { CaretRightIcon } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/cn";
import { Container } from "@/components/home/primitives";

export type Crumb = { label: string; href?: string };

/** Where the page sits: links up the tree, the last item is the current page. */
export function Breadcrumbs({ items, label }: { items: Crumb[]; label: string }) {
  return (
    <nav aria-label={label}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-ink-3">
        {items.map((item, i) => (
          <li key={`${item.label}-${i}`} className="flex items-center gap-1.5">
            {i > 0 && <CaretRightIcon aria-hidden="true" size={12} weight="bold" className="text-ink-4" />}
            {item.href ? (
              <Link href={item.href} className="rounded-sm font-medium transition-colors hover:text-brand">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-medium text-ink-2">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * Header band for every inner page: breadcrumbs, title, a short line and an
 * optional drawing, on the same soft green graph paper as the footer.
 */
export function PageHero({
  crumbs,
  crumbsLabel,
  eyebrow,
  title,
  text,
  art,
  children,
}: {
  crumbs: Crumb[];
  crumbsLabel: string;
  eyebrow?: string;
  title: string;
  text?: string;
  art?: React.ReactNode;
  /** Extra content under the text: stats, chips, actions. */
  children?: React.ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-line">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,var(--color-art-plate),var(--color-paper))]" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-plot [mask-image:linear-gradient(to_bottom,#000,transparent_85%)]" />
      <Container
        className={cn(
          "grid items-center gap-8 pt-8 pb-12 sm:pt-10 sm:pb-14",
          art && "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12 lg:pb-12",
        )}
      >
        <div className="animate-rise motion-reduce:animate-none">
          <Breadcrumbs items={crumbs} label={crumbsLabel} />
          {eyebrow && <p className="mt-7 text-eyebrow text-brand sm:mt-9">{eyebrow}</p>}
          <h1
            className={cn(
              "text-[clamp(2.25rem,1.55rem+2.6vw,3.6rem)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance text-ink",
              eyebrow ? "mt-3" : "mt-7 sm:mt-9",
            )}
          >
            {title}
          </h1>
          {text && <p className="mt-4 max-w-xl text-lead text-pretty text-ink-2">{text}</p>}
          {children && <div className="mt-7">{children}</div>}
        </div>
        {art && (
          <div className="mx-auto w-full max-w-[15rem] animate-rise [animation-delay:120ms] motion-reduce:animate-none sm:max-w-sm lg:max-w-none">
            {art}
          </div>
        )}
      </Container>
    </section>
  );
}

/** Small figure + label pair for page headers ("5 mavzu"). */
export function Stat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="rounded-2xl bg-surface/80 px-4 py-3 ring-1 ring-line backdrop-blur-sm">
      <p className="text-2xl leading-none font-semibold tracking-[-0.03em] text-ink tabular-nums">{value}</p>
      <p className="mt-1.5 text-[13px] font-medium text-ink-3">{label}</p>
    </div>
  );
}

/** Placeholder while a page's URL data streams in. */
export function PageSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="h-72 border-b border-line bg-art-plate/70" />
      <Container className="grid gap-4 py-12">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-2xl bg-sunken motion-reduce:animate-none" />
        ))}
      </Container>
    </div>
  );
}
