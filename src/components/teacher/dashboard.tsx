import Link from "next/link";
import type { ComponentType } from "react";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BookOpenTextIcon,
  CheckCircleIcon,
  NotePencilIcon,
  PresentationIcon,
  PuzzlePieceIcon,
} from "@phosphor-icons/react/ssr";
import type { IconProps } from "@phosphor-icons/react";
import { gradeLabel } from "@/content/education";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { TeacherArt } from "@/components/art/mode-art";
import { bandStyles } from "@/components/catalog/band-styles";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/routes";
import { libraryTotals, teacherLibrary, topicsOf } from "./library";

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ""));

type Tone = "brand" | "sky" | "sun" | "coral";

const toneChip: Record<Tone, string> = {
  brand: "bg-brand-soft text-brand-ink",
  sky: "bg-art-sky-soft text-uni-ink",
  sun: "bg-art-sun-soft text-gold-ink",
  coral: "bg-art-coral-soft text-warm-ink",
};

function StatCard({
  icon: Icon,
  tone,
  value,
  label,
  href,
  delay,
}: {
  icon: ComponentType<IconProps>;
  tone: Tone;
  value: number;
  label: string;
  href?: string;
  delay: number;
}) {
  const body = (
    <>
      <span className={cn("grid size-11 place-items-center rounded-xl", toneChip[tone])}>
        <Icon size={22} weight="duotone" />
      </span>
      <span className="mt-5 block text-[2rem] leading-none font-semibold tracking-[-0.03em] text-ink tabular-nums">
        {value}
      </span>
      <span className="mt-1.5 block text-sm font-medium text-ink-3">{label}</span>
      {href && (
        <ArrowUpRightIcon
          aria-hidden="true"
          size={18}
          weight="bold"
          className="absolute top-5 right-5 text-ink-4 transition-[color,transform] duration-300 ease-(--ease-spring) group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand"
        />
      )}
    </>
  );
  const cls =
    "group relative block animate-rise rounded-[1.25rem] bg-surface p-5 shadow-card ring-1 ring-line motion-reduce:animate-none";
  return href ? (
    <Link
      href={href}
      style={{ animationDelay: `${delay}ms` }}
      className={cn(cls, "transition-shadow duration-300 hover:shadow-card-hover")}
    >
      {body}
    </Link>
  ) : (
    <div style={{ animationDelay: `${delay}ms` }} className={cls}>
      {body}
    </div>
  );
}

/** Teacher dashboard: greeting, real counts, readiness per grade, a lesson plan. */
export function TeacherDashboard({ t, locale, name }: { t: Dictionary; locale: Locale; name: string }) {
  const T = t.teacher;
  const library = teacherLibrary(locale);
  const totals = libraryTotals(library);

  const stats = [
    { key: "topics", icon: CheckCircleIcon, tone: "brand", value: totals.topics, label: T.stats.topics },
    { key: "lessons", icon: BookOpenTextIcon, tone: "sky", value: totals.lessons, label: T.stats.lessons, href: routes.teacher(locale, "library") },
    { key: "exercises", icon: NotePencilIcon, tone: "sun", value: totals.exercises, label: T.stats.exercises, href: routes.teacher(locale, "library") },
    { key: "games", icon: PuzzlePieceIcon, tone: "coral", value: totals.games, label: T.stats.games, href: routes.teacher(locale, "games") },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <section className="relative isolate overflow-hidden rounded-[1.75rem] bg-[linear-gradient(140deg,var(--color-art-plate),var(--color-art-plate-2))] ring-1 ring-art-mint-2/70">
        <span
          aria-hidden="true"
          className="bg-plot absolute inset-0 -z-10 opacity-60 [mask-image:linear-gradient(90deg,transparent,black_60%)]"
        />
        <div className="grid items-center gap-6 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_15rem] lg:p-10 xl:grid-cols-[minmax(0,1fr)_19rem]">
          <div className="animate-rise motion-reduce:animate-none">
            <h1 className="text-[clamp(1.85rem,1.4rem+1.6vw,2.6rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-balance text-ink">
              {fill(T.greeting, { name })}
            </h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-pretty text-ink-2 sm:text-base">{T.text}</p>
          </div>
          <div className="hidden md:block">
            <TeacherArt />
          </div>
        </div>
      </section>

      {/* Counts */}
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map((s, i) => (
          <li key={s.key}>
            <StatCard
              icon={s.icon}
              tone={s.tone}
              value={s.value}
              label={s.label}
              href={"href" in s ? s.href : undefined}
              delay={60 + i * 60}
            />
          </li>
        ))}
      </ul>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        {/* Readiness per grade */}
        <section
          aria-labelledby="progress-title"
          className="rounded-[1.5rem] bg-surface p-5 shadow-card ring-1 ring-line sm:p-6"
        >
          <h2 id="progress-title" className="text-lg font-semibold tracking-tight text-ink">
            {T.progress.title}
          </h2>
          <p className="mt-1 text-sm text-ink-3">{T.progress.text}</p>

          <ul className="mt-5 divide-y divide-line">
            {library.map((g) => {
              const band = bandStyles[g.band];
              const topics = topicsOf(g);
              const ready = topics.length;
              const pct = g.total ? Math.round((ready / g.total) * 100) : 0;
              const counts = [
                { key: "lessons", icon: BookOpenTextIcon, n: topics.filter((x) => x.materials.book).length, label: t.school.book },
                { key: "workbooks", icon: NotePencilIcon, n: topics.reduce((n, x) => n + x.exercises, 0), label: T.stats.exercises },
                { key: "games", icon: PuzzlePieceIcon, n: topics.reduce((n, x) => n + x.games, 0), label: t.school.games },
              ];
              return (
                <li key={g.grade} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 py-5 first:pt-0 last:pb-0 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-5">
                  <span
                    className={cn(
                      "grid size-12 shrink-0 place-items-center rounded-2xl text-xl font-semibold tabular-nums sm:size-14 sm:text-2xl",
                      band.soft,
                      band.ink,
                    )}
                  >
                    {g.grade}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-[15px] font-semibold text-ink">{gradeLabel(t.school.grade, g.grade)}</h3>
                      <span className="text-sm font-semibold text-ink tabular-nums">{pct}%</span>
                    </div>
                    <div
                      role="meter"
                      aria-valuemin={0}
                      aria-valuemax={g.total}
                      aria-valuenow={ready}
                      aria-label={fill(T.progress.ready, { ready, total: g.total })}
                      className="mt-2 h-2 overflow-hidden rounded-full bg-sunken"
                    >
                      <span className={cn("block h-full rounded-full", band.bar)} style={{ width: `${pct}%` }} />
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-ink-3">
                      <span>{fill(T.progress.ready, { ready, total: g.total })}</span>
                      {counts.map(({ key, icon: Icon, n, label }) => (
                        <span key={key} className="inline-flex items-center gap-1.5" title={label}>
                          <Icon aria-hidden="true" size={15} weight="duotone" className="text-ink-4" />
                          <span className="tabular-nums">{n}</span>
                          <span className="sr-only">{label}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                  <Link
                    href={routes.teacherSchool(locale, g.grade)}
                    className="col-span-2 inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold text-brand ring-1 ring-line transition-colors hover:bg-brand-tint hover:ring-brand/30 sm:col-span-1"
                  >
                    {T.gradePage}
                    <ArrowRightIcon aria-hidden="true" size={14} weight="bold" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Lesson plan + tip */}
        <div className="space-y-6">
          <section
            aria-labelledby="plan-title"
            className="rounded-[1.5rem] bg-night p-6 text-night-ink ring-1 ring-night-line/60"
          >
            <h2 id="plan-title" className="text-lg font-semibold tracking-tight">
              {T.plan.title}
            </h2>
            <p className="mt-1 text-sm text-night-ink-2">{T.plan.text}</p>
            <ol className="mt-5 space-y-0">
              {T.plan.steps.map((step, i) => {
                const href = routes.teacher(locale, (["library", "library", "games"] as const)[i]);
                return (
                  <li key={step.title} className="relative pb-5 pl-12 last:pb-0">
                    {i < T.plan.steps.length - 1 && (
                      <span aria-hidden="true" className="absolute top-9 bottom-1 left-[17px] w-px bg-night-line" />
                    )}
                    <span className="absolute top-0 left-0 grid size-9 place-items-center rounded-full bg-gold text-sm font-bold text-night tabular-nums">
                      {i + 1}
                    </span>
                    <Link href={href} className="group block pt-1">
                      <span className="flex items-center gap-1.5 text-[15px] font-semibold text-night-ink">
                        {step.title}
                        <ArrowRightIcon
                          aria-hidden="true"
                          size={13}
                          weight="bold"
                          className="text-gold opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                        />
                      </span>
                      <span className="mt-0.5 block text-[13.5px] leading-snug text-night-ink-2">{step.text}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="rounded-[1.5rem] bg-surface p-6 shadow-card ring-1 ring-line">
            <span className="grid size-11 place-items-center rounded-xl bg-brand-soft text-brand-ink">
              <PresentationIcon aria-hidden="true" size={22} weight="duotone" />
            </span>
            <h2 className="mt-4 text-[15px] font-semibold text-ink">{T.tip.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-pretty text-ink-2">{T.tip.text}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
