"use client";

import Link from "next/link";
import type { ComponentType } from "react";
import {
  ArrowRightIcon,
  BookOpenTextIcon,
  ClockCounterClockwiseIcon,
  DiceFiveIcon,
  FunctionIcon,
  GridNineIcon,
  PencilSimpleLineIcon,
  TrophyIcon,
  type IconProps,
} from "@phosphor-icons/react";
import type { Band } from "@/content/education";
import { cn } from "@/lib/cn";
import { bandMark } from "./shared";
import type { NavData, NavGrade, NavLink, NavMenus } from "./types";


type PanelProps<K extends keyof NavMenus> = {
  data: NavMenus[K];
  labels: NavData["labels"];
  onNavigate: () => void;
};

/* --------------------------------------------------------------------------
   Shared pieces
   -------------------------------------------------------------------------- */

export function SoonTag({ children, tone = "light" }: { children: string; tone?: "light" | "night" }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center rounded-full px-2 text-[11px] leading-none font-semibold",
        tone === "night" ? "bg-night-line text-night-ink-2" : "bg-sunken text-ink-2",
      )}
    >
      {children}
    </span>
  );
}

function FooterLink({ link, onNavigate }: { link: NavLink; onNavigate: () => void }) {
  return (
    <Link
      href={link.href}
      onClick={onNavigate}
      className="group inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-brand transition-colors hover:bg-brand-tint hover:text-brand-hover"
    >
      {link.title}
      <ArrowRightIcon
        size={14}
        weight="bold"
        className="transition-transform duration-300 ease-(--ease-spring) group-hover:translate-x-0.5"
      />
    </Link>
  );
}

/** A grade tile: big numeral, unit word underneath, green dot when it has lessons. */
export function GradeTile({
  grade,
  unit,
  onNavigate,
  size = "md",
}: {
  grade: NavGrade;
  unit: string;
  onNavigate?: () => void;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <Link
      href={grade.href}
      onClick={onNavigate}
      aria-label={grade.label}
      className={cn(
        "group relative flex flex-col items-center justify-center rounded-xl ring-1 ring-line transition-[background-color,box-shadow,transform] duration-200",
        "hover:bg-brand-tint hover:ring-brand/30 active:scale-[0.97]",
        size === "sm" ? "h-14" : size === "md" ? "h-16" : "h-16 sm:h-[5.5rem]",
        grade.available ? "bg-surface" : "bg-paper",
      )}
    >
      <span
        className={cn(
          "leading-none font-semibold tracking-[-0.03em] tabular-nums",
          size === "lg" ? "text-[1.375rem] sm:text-[1.75rem]" : "text-[1.375rem]",
          grade.available ? "text-brand-ink" : "text-ink-2",
        )}
      >
        {grade.n}
      </span>
      {unit && <span className="mt-1 text-[11px] leading-none font-medium text-ink-3">{unit}</span>}
      {grade.available && (
        <span aria-hidden="true" className="absolute top-2 right-2 size-1.5 rounded-full bg-brand" />
      )}
    </Link>
  );
}


/* --------------------------------------------------------------------------
   School: all eleven grades, grouped by stage
   -------------------------------------------------------------------------- */

const bandChip: Record<Band, string> = {
  primary: "bg-warm-soft text-warm-ink ring-warm/25 hover:bg-warm hover:text-white hover:ring-warm",
  lower: "bg-school-soft text-school-ink ring-school/25 hover:bg-school hover:text-white hover:ring-school",
  upper: "bg-uni-soft text-uni-ink ring-uni/25 hover:bg-uni hover:text-white hover:ring-uni",
};

/** One row per stage: its name, then the grades as round number buttons. */
export function SchoolPanel({ data, onNavigate }: PanelProps<"school">) {
  return (
    <div>
      <ul className="grid gap-1">
        {data.groups.map((group) => (
          <li
            key={group.band}
            className="grid grid-cols-[10.5rem_1fr] items-center gap-4 rounded-xl px-3 py-2.5 transition-colors hover:bg-paper"
          >
            <h3 className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight text-ink">
              <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", bandMark[group.band])} />
              {group.title}
            </h3>
            <ul className="flex flex-wrap gap-2">
              {group.grades.map((grade) => (
                <li key={grade.n}>
                  <Link
                    href={grade.href}
                    onClick={onNavigate}
                    aria-label={grade.label}
                    className={cn(
                      "grid size-11 place-items-center rounded-full text-[15px] font-semibold tabular-nums ring-1 transition-[background-color,color,box-shadow,transform] duration-200 ease-(--ease-out-quart) hover:-translate-y-0.5 active:scale-95",
                      grade.available
                        ? bandChip[group.band]
                        : "bg-surface text-ink-3 ring-line hover:bg-sunken hover:text-ink",
                    )}
                  >
                    {grade.n}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      <div className="mt-2 flex justify-end border-t border-line pt-2">
        <FooterLink link={data.all} onNavigate={onNavigate} />
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   University and Olympiad: the same quiet rows, a round icon and a title
   -------------------------------------------------------------------------- */

type Tone = "uni" | "gold";

const toneChip: Record<Tone, string> = {
  uni: "bg-uni-soft text-uni-ink ring-uni/25 group-hover:bg-uni group-hover:text-white group-hover:ring-uni",
  gold: "bg-gold-soft text-gold-ink ring-gold/35 group-hover:bg-gold group-hover:text-night group-hover:ring-gold",
};

function RowList({
  items,
  icons,
  tone,
  labels,
  onNavigate,
}: {
  items: NavLink[];
  icons: Record<string, ComponentType<IconProps>>;
  tone: Tone;
  labels: NavData["labels"];
  onNavigate: () => void;
}) {
  return (
    <ul className="grid gap-1">
      {items.map((item) => {
        const Icon = icons[item.key] ?? FunctionIcon;
        return (
          <li key={item.key}>
            <Link
              href={item.href}
              onClick={onNavigate}
              className="group flex items-center gap-3.5 rounded-xl px-3 py-2 transition-colors hover:bg-paper"
            >
              <span
                className={cn(
                  "grid size-11 shrink-0 place-items-center rounded-full ring-1 transition-[background-color,color,box-shadow,transform] duration-200 ease-(--ease-out-quart) group-hover:-translate-y-0.5",
                  toneChip[tone],
                )}
              >
                <Icon size={20} weight="regular" />
              </span>
              <span className="min-w-0 flex-1 text-[15px] font-semibold tracking-tight text-ink">{item.title}</span>
              <ArrowRightIcon
                size={14}
                weight="bold"
                aria-hidden="true"
                className="shrink-0 -translate-x-1 text-ink-3 opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100"
              />
              {item.soon && <span className="sr-only">({labels.soon})</span>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function PanelFooter({ link, onNavigate }: { link: NavLink; onNavigate: () => void }) {
  return (
    <div className="mt-2 flex justify-end border-t border-line pt-2">
      <FooterLink link={link} onNavigate={onNavigate} />
    </div>
  );
}

const subjectIcon: Record<string, ComponentType<IconProps>> = {
  analysis: FunctionIcon,
  algebra: GridNineIcon,
  probability: DiceFiveIcon,
};

export function UniversityPanel({ data, labels, onNavigate }: PanelProps<"university">) {
  return (
    <div>
      <RowList items={data.items} icons={subjectIcon} tone="uni" labels={labels} onNavigate={onNavigate} />
      <PanelFooter link={data.all} onNavigate={onNavigate} />
    </div>
  );
}

const olympiadIcon: Record<string, ComponentType<IconProps>> = {
  prep: BookOpenTextIcon,
  practice: PencilSimpleLineIcon,
  archive: ClockCounterClockwiseIcon,
  contests: TrophyIcon,
};

export function OlympiadPanel({ data, labels, onNavigate }: PanelProps<"olympiad">) {
  return (
    <div>
      <RowList items={data.items} icons={olympiadIcon} tone="gold" labels={labels} onNavigate={onNavigate} />
      <PanelFooter link={data.about} onNavigate={onNavigate} />
    </div>
  );
}
