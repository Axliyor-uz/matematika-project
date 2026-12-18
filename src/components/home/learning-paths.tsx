import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { cn } from "@/lib/cn";
import { gradeGroups } from "../nav/grade-groups";
import { GradeTile } from "../nav/nav-panels";
import { bandMark, unitOf } from "../nav/shared";
import { ArrowLink, Container, SectionHeader } from "./primitives";

function Status({ ready, children }: { ready: boolean; children: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold",
        ready ? "bg-brand-soft text-brand-ink" : "bg-sunken text-ink-2",
      )}
    >
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", ready ? "bg-brand" : "bg-ink-4")} />
      {children}
    </span>
  );
}

/** Counting chart: 1 circle, 2 triangles, 3 squares. */
function PreschoolMotif() {
  const rows = [1, 2, 3];
  return (
    <svg viewBox="0 0 168 132" aria-hidden="true" className="h-auto w-full">
      {rows.map((n, r) => {
        const y = 26 + r * 40;
        return (
          <g key={n}>
            <text x="10" y={y + 7} className="fill-kinder-ink font-math" fontSize="22">
              {n}
            </text>
            <line x1="32" y1={y - 16} x2="32" y2={y + 16} className="stroke-kinder-ink/20" />
            {Array.from({ length: n }, (_, i) => {
              const x = 56 + i * 38;
              if (r === 0) return <circle key={i} cx={x} cy={y} r="13" className="fill-gold" />;
              if (r === 1)
                return <path key={i} d={`M${x},${y - 14} L${x + 14},${y + 12} L${x - 14},${y + 12} Z`} className="fill-gold-deep" strokeLinejoin="round" />;
              return <rect key={i} x={x - 12} y={y - 12} width="24" height="24" rx="3" className="fill-surface stroke-kinder-ink/70" strokeWidth="2" />;
            })}
          </g>
        );
      })}
    </svg>
  );
}

/** Area under a curve between a and b, with a tangent: analysis at a glance. */
function UniversityMotif() {
  const f = (x: number) => 92 - 52 * Math.exp(-((x - 92) ** 2) / 1500) - x * 0.12;
  const pts = Array.from({ length: 41 }, (_, i) => 12 + i * 4);
  const curve = pts.map((x, i) => `${i ? "L" : "M"}${x},${f(x).toFixed(1)}`).join("");
  const a = 52;
  const b = 128;
  const area =
    `M${a},110 ` +
    pts.filter((x) => x >= a && x <= b).map((x) => `L${x},${f(x).toFixed(1)}`).join(" ") +
    ` L${b},110 Z`;
  const t = 128;
  const slope = (f(t + 0.5) - f(t - 0.5)) / 1;
  return (
    <svg viewBox="0 0 176 132" aria-hidden="true" className="h-auto w-full">
      <line x1="8" y1="110" x2="170" y2="110" className="stroke-uni-ink/35" />
      <line x1="16" y1="14" x2="16" y2="118" className="stroke-uni-ink/35" />
      <path d={area} className="fill-uni/15" />
      <line x1={a} y1="110" x2={a} y2={f(a)} className="stroke-uni/50" strokeDasharray="3 3" />
      <line x1={b} y1="110" x2={b} y2={f(b)} className="stroke-uni/50" strokeDasharray="3 3" />
      <path d={curve} fill="none" className="stroke-uni" strokeWidth="2.5" strokeLinecap="round" />
      <line
        x1={t - 34}
        y1={f(t) - slope * 34}
        x2={t + 34}
        y2={f(t) + slope * 34}
        className="stroke-uni-ink"
        strokeWidth="1.25"
      />
      <circle cx={t} cy={f(t)} r="3.5" className="fill-uni-ink" />
      <text x={a - 4} y="126" className="fill-uni-ink font-math" fontSize="14" fontStyle="italic">a</text>
      <text x={b - 4} y="126" className="fill-uni-ink font-math" fontSize="14" fontStyle="italic">b</text>
      <text x="82" y="100" className="fill-uni-ink font-math" fontSize="22" textAnchor="middle">∫</text>
    </svg>
  );
}

export function LearningPaths({ t, locale }: { t: Dictionary; locale: Locale }) {
  const p = t.home.paths;
  const groups = gradeGroups(t, locale);
  const tileCols = { primary: "grid-cols-5 sm:grid-cols-2", lower: "grid-cols-5 sm:grid-cols-3", upper: "grid-cols-5 sm:grid-cols-2" };

  const small = [
    {
      key: "kindergarten" as const,
      motif: <PreschoolMotif />,
      panel: "bg-gold-soft",
      tags: p.kindergarten,
    },
    {
      key: "university" as const,
      motif: <UniversityMotif />,
      panel: "bg-uni-soft",
      tags: [t.menu.university.subjects.analysis.title, t.menu.university.subjects.algebra.title, t.menu.university.subjects.probability.title],
    },
  ];

  return (
    <section id="paths" aria-labelledby="paths-title" className="pt-14 pb-20 lg:pt-20 lg:pb-28">
      <Container>
        <SectionHeader id="paths-title" eyebrow={p.eyebrow} title={p.title} text={p.text} />

        <div className="mt-12 grid gap-5 lg:mt-14 lg:grid-cols-12">
          {/* School — the main path, with every grade one click away */}
          <article
            aria-labelledby="path-school"
            className="flex flex-col rounded-[1.25rem] bg-surface p-5 shadow-card ring-1 ring-line sm:p-7 lg:col-span-12 xl:col-span-7 xl:row-span-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium text-ink-3">{t.levels.school.meta}</p>
              <Status ready>{p.available}</Status>
            </div>
            <h3 id="path-school" className="mt-3 text-[1.75rem] leading-tight font-semibold tracking-[-0.025em]">
              {t.levels.school.title}
            </h3>
            <p className="mt-2 max-w-md text-body text-ink-2">{t.levels.school.description}</p>

            <p className="mt-7 text-xs font-semibold text-ink-3">{p.pickGrade}</p>
            <div className="mt-3 grid gap-6 sm:grid-cols-[2fr_3fr_2fr] sm:gap-0 sm:divide-x sm:divide-line">
              {groups.map((group) => (
                <div key={group.band} className="sm:px-4 sm:first:pl-0 sm:last:pr-0">
                  <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <span aria-hidden="true" className={cn("h-[3px] w-4 rounded-full", bandMark[group.band])} />
                    {group.title}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-3">{group.range}</p>
                  <ul className={cn("mt-3 grid gap-2", tileCols[group.band])}>
                    {group.grades.map((grade) => (
                      <li key={grade.n}>
                        <GradeTile grade={grade} unit={unitOf(grade.label, grade.n)} size="lg" />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div aria-hidden="true" className="min-h-7 flex-1" />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <p className="flex items-center gap-2 text-xs font-medium text-ink-3">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
                {t.menu.school.available}
              </p>
              <ArrowLink href={`/${locale}/school`}>{p.open}</ArrowLink>
            </div>
          </article>

          {/* Preschool and University */}
          {small.map(({ key, motif, panel, tags }) => (
            <article
              key={key}
              aria-labelledby={`path-${key}`}
              className="group relative flex flex-col gap-5 rounded-[1.25rem] bg-surface p-5 shadow-card ring-1 ring-line transition-[box-shadow,translate] duration-300 ease-(--ease-out-quart) hover:-translate-y-0.5 hover:shadow-card-hover sm:flex-row sm:p-6 lg:col-span-6 xl:col-span-5"
            >
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex flex-wrap items-center gap-3">
                  <p className="text-sm font-medium text-ink-3">{t.levels[key].meta}</p>
                  <Status ready={false}>{p.soon}</Status>
                </div>
                <h3 id={`path-${key}`} className="mt-3 text-heading">
                  {t.levels[key].title}
                </h3>
                <p className="mt-1.5 text-body text-ink-2">{t.levels[key].description}</p>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <li key={tag} className="rounded-full bg-paper px-2.5 py-1 text-xs font-medium text-ink-2 ring-1 ring-line">
                      {tag}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/${locale}/${key}`}
                  className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[15px] font-semibold text-brand after:absolute after:inset-0 after:rounded-[1.25rem] hover:text-brand-hover"
                >
                  {p.open}
                  <ArrowRightIcon
                    size={15}
                    weight="bold"
                    className="transition-transform duration-300 ease-(--ease-spring) group-hover:translate-x-0.5"
                  />
                </Link>
              </div>
              <div className={cn("grid place-items-center rounded-xl p-4 sm:w-44 sm:shrink-0", panel)}>
                <div className="w-full max-w-44">{motif}</div>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
