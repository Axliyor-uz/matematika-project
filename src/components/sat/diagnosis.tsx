"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CaretDownIcon,
  CheckCircleIcon,
  CrosshairIcon,
  FlagPennantIcon,
  LightbulbIcon,
  MinusCircleIcon,
  PlayIcon,
  QuestionIcon,
  SealCheckIcon,
  StethoscopeIcon,
  TrendDownIcon,
  TrendUpIcon,
  TrophyIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { assemble, formatBand, maxPerModule, sampleTests, suggestedMinutes } from "@/content/sat/engine";
import { diagnose, LEVELS, levelSummary, mastery as masteryFor, midScore, pct, type Diagnosis, type Mastery } from "@/content/sat/diagnosis";
import type { SatAttempt, SatDifficulty, SatDomain } from "@/content/sat/types";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { cn } from "@/lib/cn";
import { SatFigureView } from "./figures";
import { MathText } from "./math-text";
import { domainTone } from "./meta";
import { pillButton } from "./modal";
import { attempts, customTests, goal as goalStore, useStore } from "./store";

type Labels = Dictionary["teacher"]["sat"];
type D = Labels["diagnosis"];
type Range = "last5" | "last10" | "all";
type Level = NonNullable<ReturnType<typeof levelSummary>>;

const noop = () => () => {};
const fill = (s: string, vars: Record<string, string | number>) =>
  Object.entries(vars).reduce((acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)), s);
const GOALS = [500, 600, 650, 700, 750, 800];
const VIOLET = "var(--color-mod-violet)";
const VIOLET_PAST = "color-mix(in oklab, var(--color-mod-violet) 40%, var(--color-surface))";

/** "My level" and "Diagnosis", drawn from the saved results stack. Pictures first, few words. */
export function SatDiagnosis({
  labels: L,
  domainTitle,
  locale,
  hubHref,
  runBase,
}: {
  labels: Labels;
  domainTitle: Record<SatDomain, string>;
  locale: Locale;
  hubHref: string;
  runBase: string;
}) {
  const D = L.diagnosis;
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const list = useStore(attempts);
  const [range, setRange] = useState<Range>("last10");

  const level = useMemo(() => levelSummary(list), [list]);
  const scoped = useMemo(() => (range === "all" ? list : list.slice(0, range === "last5" ? 5 : 10)), [list, range]);
  const diag = useMemo(() => diagnose(scoped), [scoped]);

  const header = (
    <header className="flex animate-rise items-center gap-4 motion-reduce:animate-none">
      <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-2xl bg-(--color-mod-violet) text-white">
        <StethoscopeIcon size={26} weight="duotone" />
      </span>
      <div className="min-w-0">
        <Link href={hubHref} className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink-3 hover:text-ink">
          <ArrowLeftIcon size={13} weight="bold" /> {D.back}
        </Link>
        <h1 className="text-[clamp(1.6rem,1.3rem+1.2vw,2.2rem)] leading-tight font-semibold tracking-[-0.03em] text-ink">{D.title}</h1>
      </div>
    </header>
  );

  if (!mounted) return <div className="space-y-8">{header}</div>;

  if (!level) {
    return (
      <div className="space-y-8">
        {header}
        <div className="rounded-[1.5rem] bg-surface px-6 py-14 text-center shadow-card ring-1 ring-line">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-sunken text-ink-3">
            <CrosshairIcon size={28} weight="duotone" />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-ink">{D.emptyTitle}</h2>
          <p className="mt-1 text-[15px] text-ink-3">{D.emptyText}</p>
          <Link href={`${runBase}/${sampleTests[0].id}`} className={cn(pillButton.dark, "mt-6")}>
            <PlayIcon size={15} weight="fill" /> {D.emptyCta}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {header}

      {/* ── My level ── */}
      <section aria-label={D.level.title} className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <LevelGauge D={D} level={level} />
        <div className="grid min-w-0 content-start gap-4">
          <ul className="grid grid-cols-2 gap-3">
            <Tile icon={<PlayIcon size={18} weight="duotone" />} label={D.stats.latest} value={String(level.latest)} />
            <Tile icon={<TrophyIcon size={18} weight="duotone" />} label={D.stats.best} value={String(level.best)} />
            <Tile
              icon={level.change !== null && level.change < 0 ? <TrendDownIcon size={18} weight="bold" /> : <TrendUpIcon size={18} weight="bold" />}
              tone={level.change === null || level.change === 0 ? undefined : level.change > 0 ? "text-good-ink" : "text-bad-ink"}
              label={D.stats.change}
              value={level.change === null ? "—" : `${level.change > 0 ? "+" : ""}${level.change}`}
            />
            <Tile icon={<SealCheckIcon size={18} weight="duotone" />} label={D.stats.harder} value={fill(D.stats.of, { a: level.harder, b: level.sittings })} />
          </ul>
          <HistoryChart D={D} list={list} locale={locale} />
        </div>
      </section>

      {/* ── Diagnosis ── */}
      <section aria-labelledby="sat-diag" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="sat-diag" className="text-xl font-semibold tracking-tight text-ink">{D.diagTitle}</h2>
          <div className="flex rounded-full bg-sunken p-1" role="radiogroup" aria-label={D.diagTitle}>
            {(["last5", "last10", "all"] as Range[]).map((r) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={range === r}
                onClick={() => setRange(r)}
                className={cn("h-8 rounded-full px-3 text-[13px] font-semibold transition-colors", range === r ? "bg-surface text-ink shadow-card" : "text-ink-3 hover:text-ink")}
              >
                {D.range[r]}
              </button>
            ))}
          </div>
        </div>

        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label={D.domains}>
          {diag.domains.map((d, i) => (
            <DomainRing key={d.domain} D={D} name={domainTitle[d.domain]} dot={domainTone[d.domain].dot} correct={d.correct} total={d.total} mastery={d.mastery} delay={i * 70} />
          ))}
        </ul>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Staircase D={D} diag={diag} names={L.bank.difficulty} />
          <AnswersPanel D={D} diag={diag} />
          <Focus D={D} diag={diag} domainTitle={domainTitle} runBase={runBase} />
        </div>

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <Skills D={D} diag={diag} />
          <Mistakes D={D} diag={diag} />
        </div>
      </section>
    </div>
  );
}

/* ── Small pieces ───────────────────────────────────────────────────────── */

function Panel({ title, aside, children, className }: { title: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0 rounded-[1.5rem] bg-surface p-5 shadow-card ring-1 ring-line", className)}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="font-semibold text-ink">{title}</h3>
        {aside}
      </div>
      {children}
    </div>
  );
}

function Tile({ icon, label, value, tone }: { icon: ReactNode; label: string; value: string; tone?: string }) {
  return (
    <li className="flex items-center gap-3 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-line">
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl bg-sunken text-ink-2", tone)}>{icon}</span>
      <span className="min-w-0">
        <span className="block truncate text-[12.5px] font-medium text-ink-3">{label}</span>
        <span className={cn("block text-xl font-semibold tracking-tight text-ink tabular-nums", tone)}>{value}</span>
      </span>
    </li>
  );
}

const chip: Record<Mastery, { cls: string; ink: string; Icon: typeof CheckCircleIcon }> = {
  strong: { cls: "bg-good-soft text-good-ink", ink: "text-good-ink", Icon: CheckCircleIcon },
  okay: { cls: "bg-gold-soft text-gold-ink", ink: "text-gold-ink", Icon: MinusCircleIcon },
  weak: { cls: "bg-bad-soft text-bad-ink", ink: "text-bad-ink", Icon: WarningCircleIcon },
  unknown: { cls: "bg-sunken text-ink-3", ink: "text-ink-3", Icon: QuestionIcon },
};

function MasteryChip({ D, mastery }: { D: D; mastery: Mastery }) {
  const { cls, Icon } = chip[mastery];
  return (
    <span className={cn("inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2 text-xs font-semibold", cls)}>
      <Icon size={13} weight="bold" aria-hidden="true" />
      {D.mastery[mastery]}
    </span>
  );
}

/* ── Level gauge ────────────────────────────────────────────────────────── */

/** A half circle from 200 to 800 cut into the five levels: a dot at the score, a flag at the goal. */
function LevelGauge({ D, level }: { D: D; level: Level }) {
  const saved = useStore(goalStore);
  const target = saved ?? GOALS.find((g) => g > level.score) ?? 800;
  const reached = level.score >= target;

  const R = 116, C = 150, CY = 140, SW = 20;
  const angle = (v: number) => Math.PI * (1 - (Math.min(800, Math.max(200, v)) - 200) / 600);
  const at = (v: number, r = R) => [C + r * Math.cos(angle(v)), CY - r * Math.sin(angle(v))] as const;
  const arc = (a: number, b: number) => {
    const [x1, y1] = at(a);
    const [x2, y2] = at(b);
    return `M${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2}`;
  };
  const [dx, dy] = at(level.score);
  const [g1x, g1y] = at(target, R - SW / 2 - 5);
  const [g2x, g2y] = at(target, R + SW / 2 + 10);

  return (
    <div className="flex flex-col items-center rounded-[1.5rem] bg-[linear-gradient(160deg,color-mix(in_oklab,var(--color-mod-violet)_10%,var(--color-surface)),var(--color-surface)_70%)] p-6 shadow-card ring-1 ring-line">
      <p className="self-start text-sm font-semibold text-(--color-mod-violet)">{D.level.title}</p>
      <div className="relative w-full max-w-sm">
        <svg viewBox="0 0 300 160" className="h-auto w-full" role="img" aria-label={`${D.level.names[level.level.key]}, ${level.score}`}>
          {LEVELS.map((l, i) => (
            <path
              key={l.key}
              d={arc(l.min + (i ? 4 : 0), Math.min(800, l.max + 10) - (i < LEVELS.length - 1 ? 4 : 0))}
              fill="none"
              strokeWidth={SW}
              style={{ stroke: i === level.index ? VIOLET : i < level.index ? VIOLET_PAST : "var(--color-sunken)" }}
            >
              <title>{`${D.level.names[l.key]} ${l.min}–${l.max}`}</title>
            </path>
          ))}
          <line x1={g1x} y1={g1y} x2={g2x} y2={g2y} className="stroke-ink" strokeWidth={3} strokeLinecap="round" />
          <circle cx={dx} cy={dy} r={12} className="fill-surface" />
          <circle cx={dx} cy={dy} r={8} className="animate-fade fill-ink motion-reduce:animate-none" />
          <text x={C - R} y={CY + 18} textAnchor="middle" className="fill-ink-4 text-[11px] tabular-nums">200</text>
          <text x={C + R} y={CY + 18} textAnchor="middle" className="fill-ink-4 text-[11px] tabular-nums">800</text>
        </svg>
        <div className="absolute inset-x-0 bottom-2 text-center">
          <p className="text-5xl leading-none font-semibold tracking-[-0.04em] text-ink tabular-nums">{level.score}</p>
          <p className="mt-1.5 text-lg font-semibold text-(--color-mod-violet)">{D.level.names[level.level.key]}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[13px] font-semibold">
        <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-surface px-3 text-ink ring-1 ring-line">
          <TrendUpIcon size={14} weight="bold" className="text-(--color-mod-violet)" />
          {level.next && level.toNext !== null ? fill(D.level.next, { level: D.level.names[level.next.key], n: level.toNext }) : D.level.top}
        </span>
        <span className={cn("inline-flex h-7 items-center gap-1.5 rounded-full px-3 ring-1", reached ? "bg-good-soft text-good-ink ring-good/30" : "bg-surface text-ink ring-line")}>
          <FlagPennantIcon size={14} weight="fill" />
          {D.goal.title} {target} · {reached ? D.goal.reached : fill(D.goal.gap, { n: target - level.score })}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap justify-center gap-1" role="radiogroup" aria-label={D.goal.title}>
        {GOALS.map((g) => (
          <button
            key={g}
            type="button"
            role="radio"
            aria-checked={target === g}
            onClick={() => goalStore.set(g)}
            className={cn("h-8 rounded-full px-3 text-[13px] font-semibold tabular-nums transition-colors", target === g ? "bg-ink text-paper" : "text-ink-3 hover:bg-sunken hover:text-ink")}
          >
            {g}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Score history ──────────────────────────────────────────────────────── */

function HistoryChart({ D, list, locale }: { D: D; list: SatAttempt[]; locale: Locale }) {
  const saved = useStore(goalStore);
  const [hover, setHover] = useState<number | null>(null);
  const points = list.slice(0, 12).reverse(); // oldest first
  const fmt = new Intl.DateTimeFormat(locale === "uz" ? "uz-Latn" : locale, { day: "numeric", month: "short" });

  const W = 560, H = 170, left = 34, right = 10, top = 14, bottom = 12;
  const y = (v: number) => top + (1 - (v - 200) / 600) * (H - top - bottom);
  const step = (W - left - right) / Math.max(1, points.length);
  const cx = (i: number) => left + step * (i + 0.5);
  const mids = points.map(midScore);
  const line = mids.map((m, i) => `${i ? "L" : "M"}${cx(i)} ${y(m)}`).join(" ");
  const h = hover !== null ? points[hover] : null;

  return (
    <Panel title={D.history.title}>
      <div className="-mx-5 -mt-14 overflow-x-auto px-5 pt-14">
      <div className="relative min-w-[30rem]">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${D.history.title}: ${mids.join(", ")}`} onMouseLeave={() => setHover(null)}>
          {[200, 400, 600, 800].map((v) => (
            <g key={v}>
              <line x1={left} x2={W - right} y1={y(v)} y2={y(v)} className="stroke-line" strokeWidth={1} />
              <text x={left - 7} y={y(v) + 4} textAnchor="end" className="fill-ink-3 text-[12px] tabular-nums">{v}</text>
            </g>
          ))}
          {saved && (
            <g>
              <line x1={left} x2={W - right} y1={y(saved)} y2={y(saved)} className="stroke-ink-3" strokeWidth={1.5} strokeDasharray="5 5" />
              <text x={W - right} y={y(saved) - 5} textAnchor="end" className="fill-ink-2 text-[12px] font-semibold">{D.history.goal} {saved}</text>
            </g>
          )}
          {points.map((a, i) => {
            const w = Math.min(18, step * 0.5);
            return (
              <rect
                key={`b${a.id}`}
                x={cx(i) - w / 2}
                y={y(a.band.upper)}
                width={w}
                height={Math.max(4, y(a.band.lower) - y(a.band.upper))}
                rx={4}
                className={cn("fill-brand-soft transition-opacity", hover === i ? "opacity-100" : "opacity-70")}
              />
            );
          })}
          {points.length > 1 && <path d={line} fill="none" className="stroke-brand" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />}
          {points.map((a, i) => (
            <circle key={`d${a.id}`} cx={cx(i)} cy={y(mids[i])} r={hover === i ? 6 : 4.5} className="fill-brand stroke-surface" strokeWidth={2} />
          ))}
          {points.map((a, i) => (
            <rect
              key={`h${a.id}`}
              x={cx(i) - step / 2}
              y={0}
              width={step}
              height={H}
              fill="transparent"
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              tabIndex={0}
              aria-label={`${fill(D.history.test, { n: i + 1 })}: ${formatBand(a.band)}`}
              className="outline-none"
            />
          ))}
        </svg>
        {h && hover !== null && (
          <div
            className="pointer-events-none absolute z-10 w-max -translate-x-1/2 -translate-y-full rounded-xl bg-ink px-3 py-2 text-paper shadow-pop"
            style={{ left: `${(cx(hover) / W) * 100}%`, top: `${(y(h.band.upper) / H) * 100}%`, marginTop: -10 }}
          >
            <p className="text-[11px] text-paper/70">{fmt.format(h.finishedAt)} · {h.correct}/{h.total}</p>
            <p className="text-[15px] font-semibold tabular-nums">{formatBand(h.band)}</p>
          </div>
        )}
      </div>
      </div>
    </Panel>
  );
}

/* ── Diagnosis pieces ───────────────────────────────────────────────────── */

/** One domain as a ring: the share answered correctly, its percent in the middle. */
function DomainRing({ D, name, dot, correct, total, mastery, delay }: { D: D; name: string; dot: string; correct: number; total: number; mastery: Mastery; delay: number }) {
  const p = pct({ correct, total });
  const r = 34;
  const len = 2 * Math.PI * r;
  return (
    <li style={{ animationDelay: `${delay}ms` }} className="flex animate-rise flex-col items-center rounded-[1.5rem] bg-surface p-4 text-center shadow-card ring-1 ring-line motion-reduce:animate-none">
      <div className="relative size-24">
        <svg viewBox="0 0 84 84" className="size-full -rotate-90" role="img" aria-label={`${name}: ${p}%`}>
          <circle cx={42} cy={42} r={r} fill="none" strokeWidth={9} className="stroke-sunken" />
          <circle cx={42} cy={42} r={r} fill="none" strokeWidth={9} strokeLinecap="round" strokeDasharray={`${(p / 100) * len} ${len}`} className="stroke-brand" />
        </svg>
        <span className="absolute inset-0 grid place-items-center text-xl font-semibold text-ink tabular-nums">{p}%</span>
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-ink">
        <span className={cn("size-2.5 shrink-0 rounded-full", dot)} />
        <span className="line-clamp-2">{name}</span>
      </p>
      <div className="mt-2 flex items-center gap-2">
        <MasteryChip D={D} mastery={mastery} />
        <span className="text-xs font-semibold text-ink-3 tabular-nums">{correct}/{total}</span>
      </div>
    </li>
  );
}

/** Easy, medium, hard as three columns: how much of each is answered correctly. */
function Staircase({ D, diag, names }: { D: D; diag: Diagnosis; names: Record<SatDifficulty, string> }) {
  return (
    <Panel title={D.difficulty}>
      <div className="flex h-44 items-end gap-3">
        {(["easy", "medium", "hard"] as SatDifficulty[]).map((lv) => {
          const { correct, total } = diag.levels[lv];
          const p = pct({ correct, total });
          const m = masteryFor(correct, total);
          const { Icon, ink } = chip[m];
          return (
            <div key={lv} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <span className="text-sm font-semibold text-ink tabular-nums">{total ? `${p}%` : "—"}</span>
              <div className="flex w-full flex-1 items-end overflow-hidden rounded-xl bg-sunken">
                <div className="w-full rounded-xl bg-brand" style={{ height: `${total ? Math.max(4, p) : 0}%` }} />
              </div>
              <span className="flex items-center gap-1 text-[13px] font-semibold text-ink-2">
                <Icon size={13} weight="bold" className={ink} aria-label={D.mastery[m]} />
                {names[lv]}
              </span>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

function AnswersPanel({ D, diag }: { D: D; diag: Diagnosis }) {
  const o = diag.overall;
  const parts = [
    { key: "correct", n: o.correct, label: D.correct, cls: "bg-good" },
    { key: "wrong", n: o.wrong, label: D.wrong, cls: "bg-bad" },
    { key: "blank", n: o.blank, label: D.blank, cls: "bg-line-strong" },
  ];
  return (
    <Panel title={D.answers}>
      <div className="flex h-4 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={parts.map((p) => `${p.label} ${p.n}`).join(", ")}>
        {parts.filter((p) => p.n > 0).map((p) => (
          <span key={p.key} className={cn("h-full first:rounded-l-full last:rounded-r-full", p.cls)} style={{ width: `${(p.n / Math.max(1, o.total)) * 100}%` }} />
        ))}
      </div>
      <ul className="mt-4 grid grid-cols-3 gap-2">
        {parts.map(({ key, n, label, cls }) => (
          <li key={key}>
            <span className="flex items-center gap-1.5 text-[12.5px] text-ink-3">
              <span className={cn("size-2.5 shrink-0 rounded-sm", cls)} />
              <span className="truncate">{label}</span>
            </span>
            <span className="text-2xl font-semibold text-ink tabular-nums">{n}</span>
          </li>
        ))}
      </ul>
      {diag.pattern && (
        <p className="mt-4 flex gap-2 rounded-xl bg-gold-soft p-3 text-[13px] leading-snug text-gold-ink">
          <LightbulbIcon size={17} weight="duotone" className="shrink-0" />
          {D.pattern[diag.pattern]}
        </p>
      )}
    </Panel>
  );
}

/** Saves an adaptive test on the given domains to the teacher's tests and returns its id. */
function saveFocusTest(domains: SatDomain[], title: string) {
  const n = Math.min(8, maxPerModule(domains));
  const id = `t-${Date.now().toString(36)}`;
  customTests.set((list) => [
    { id, title, kind: "custom", domains, minutes: suggestedMinutes(n), createdAt: Date.now(), ...assemble(domains, n, Math.floor(Math.random() * 1e9)) },
    ...list,
  ]);
  return id;
}

function Focus({ D, diag, domainTitle, runBase }: { D: D; diag: Diagnosis; domainTitle: Record<SatDomain, string>; runBase: string }) {
  const router = useRouter();
  if (!diag.focus.length) {
    return (
      <div className="grid place-items-center rounded-[1.5rem] bg-good-soft p-5 text-center ring-1 ring-good/30">
        <div>
          <TrophyIcon size={34} weight="duotone" className="mx-auto text-good-ink" />
          <p className="mt-2 font-semibold text-good-ink">{D.strongAll}</p>
        </div>
      </div>
    );
  }
  const names = diag.focus.map((d) => domainTitle[d]).join(" + ");
  return (
    <div className="flex flex-col rounded-[1.5rem] bg-ink p-5 text-paper shadow-card">
      <p className="flex items-center gap-2 font-semibold">
        <CrosshairIcon size={19} weight="bold" /> {D.focusTitle}
      </p>
      <ul className="mt-4 space-y-2">
        {diag.focus.map((d) => {
          const t = diag.domains.find((x) => x.domain === d)!;
          return (
            <li key={d} className="flex items-center gap-2 rounded-xl bg-paper/10 px-3 py-2.5 text-sm">
              <span className={cn("size-2.5 shrink-0 rounded-full", domainTone[d].dot)} />
              <span className="min-w-0 flex-1 truncate font-medium">{domainTitle[d]}</span>
              <span className="font-semibold tabular-nums">{pct(t)}%</span>
            </li>
          );
        })}
      </ul>
      <div className="mt-auto pt-5">
        <button
          type="button"
          onClick={() => router.push(`${runBase}/${saveFocusTest(diag.focus, fill(D.focusName, { domains: names }))}`)}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-paper px-5 text-sm font-semibold text-ink transition-colors hover:bg-paper/90"
        >
          <PlayIcon size={15} weight="fill" /> {D.focusCta}
          <ArrowRightIcon size={15} weight="bold" />
        </button>
      </div>
    </div>
  );
}

/** The skills that need work, weakest first: red for weak, gold for nearly there. */
function Skills({ D, diag }: { D: D; diag: Diagnosis }) {
  const rows = diag.skills.filter((s) => s.mastery === "weak" || s.mastery === "okay").slice(0, 6);
  return (
    <Panel title={D.skills}>
      {rows.length === 0 ? (
        <p className="py-6 text-center text-sm text-ink-3">{D.strongAll}</p>
      ) : (
        <ul className="space-y-3.5">
          {rows.map((s) => {
            const p = pct(s);
            return (
              <li key={`${s.domain}:${s.skill}`}>
                <div className="flex items-center gap-2 text-sm">
                  <span className={cn("size-2.5 shrink-0 rounded-full", domainTone[s.domain].dot)} />
                  <span className="min-w-0 flex-1 truncate font-medium text-ink">{s.skill}</span>
                  <MasteryChip D={D} mastery={s.mastery} />
                  <span className="w-9 text-right font-semibold text-ink-2 tabular-nums">{s.correct}/{s.total}</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-sunken" role="img" aria-label={`${p}%`}>
                  <div className={cn("h-full rounded-full", s.mastery === "weak" ? "bg-bad" : "bg-gold")} style={{ width: `${Math.max(3, p)}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}

function Mistakes({ D, diag }: { D: D; diag: Diagnosis }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Panel
      title={D.mistakes}
      aside={diag.mistakes.length > 0 && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-bad-soft px-2 text-xs font-bold text-bad-ink tabular-nums">{diag.mistakes.length}</span>}
    >
      {diag.mistakes.length === 0 ? (
        <p className="py-6 text-center text-sm text-ink-3">{D.noMistakes}</p>
      ) : (
        <ul className="-mx-2 divide-y divide-line">
          {diag.mistakes.slice(0, 8).map(({ q, given, blank }) => {
            const isOpen = open === q.id;
            return (
              <li key={q.id}>
                <button type="button" onClick={() => setOpen(isOpen ? null : q.id)} aria-expanded={isOpen} className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left hover:bg-sunken/60">
                  <span className={cn("grid size-7 shrink-0 place-items-center rounded-full", blank ? "bg-sunken text-ink-3" : "bg-bad-soft text-bad-ink")}>
                    {blank ? <MinusCircleIcon size={15} weight="bold" /> : <WarningCircleIcon size={15} weight="bold" />}
                  </span>
                  <span className={cn("size-2.5 shrink-0 rounded-full", domainTone[q.domain].dot)} />
                  <span className="min-w-0 flex-1 truncate text-sm text-ink"><MathText text={q.prompt} /></span>
                  <CaretDownIcon size={15} className={cn("shrink-0 text-ink-3 transition-transform", isOpen && "rotate-180")} />
                </button>
                {isOpen && (
                  <div className="animate-in px-2 pb-4 duration-200 fade-in-0">
                    <div className={cn("grid gap-4", q.figure && "md:grid-cols-[minmax(0,1fr)_12rem]")}>
                      <div>
                        <p className="text-[15px] leading-relaxed text-ink"><MathText text={q.prompt} /></p>
                        {q.choices ? (
                          <ol className="mt-3 grid gap-1.5 sm:grid-cols-2">
                            {q.choices.map((c, i) => {
                              const letter = "ABCD"[i];
                              return (
                                <li key={letter} className={cn("flex items-baseline gap-2 rounded-lg px-2.5 py-1.5 text-sm", letter === q.answer ? "bg-good-soft text-good-ink ring-1 ring-good/40" : letter === given ? "bg-bad-soft text-bad-ink ring-1 ring-bad/30" : "bg-paper text-ink-2")}>
                                  <span className="font-bold">{letter}</span>
                                  <MathText text={c} />
                                </li>
                              );
                            })}
                          </ol>
                        ) : (
                          <p className="mt-3 flex flex-wrap gap-2 text-sm">
                            <span className="rounded-lg bg-bad-soft px-2.5 py-1 text-bad-ink">{D.yourAnswer}: <b className="font-mono">{given || D.noAnswer}</b></span>
                            <span className="rounded-lg bg-good-soft px-2.5 py-1 text-good-ink">{D.correctAnswer}: <b className="font-mono">{q.answer}</b></span>
                          </p>
                        )}
                      </div>
                      {q.figure && <SatFigureView figure={q.figure} className="self-start p-2 [&_svg]:max-h-36" />}
                    </div>
                    <div className="mt-3 flex gap-2 rounded-xl bg-brand-tint p-3.5 text-[14px] leading-relaxed text-ink-2 ring-1 ring-brand-soft">
                      <LightbulbIcon size={17} weight="duotone" className="mt-0.5 shrink-0 text-brand" />
                      <MathText text={q.explanation} />
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
