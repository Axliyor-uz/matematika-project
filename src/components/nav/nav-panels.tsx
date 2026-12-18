"use client";

import Link from "next/link";
import type { ComponentType } from "react";
import {
  ArrowRightIcon,
  DiceFiveIcon,
  FunctionIcon,
  GridNineIcon,
  MedalIcon,
  type IconProps,
} from "@phosphor-icons/react";
import type { Band } from "@/content/education";
import { cn } from "@/lib/cn";
import { bandMark, unitOf } from "./shared";
import type { NavData, NavGrade, NavLink } from "./types";


type PanelProps<K extends "school" | "university" | "olympiad"> = {
  data: NavData[K];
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

export function SchoolPanel({ data, onNavigate }: PanelProps<"school">) {
  const cols: Record<Band, string> = {
    primary: "grid-cols-2",
    lower: "grid-cols-3",
    upper: "grid-cols-2",
  };

  return (
    <div>
      <div className="grid grid-cols-[2fr_3fr_2fr] divide-x divide-line">
        {data.groups.map((group) => (
          <section key={group.band} aria-labelledby={`nav-band-${group.band}`} className="px-5 first:pl-0 last:pr-0">
            <span aria-hidden="true" className={cn("block h-[3px] w-6 rounded-full", bandMark[group.band])} />
            <h3 id={`nav-band-${group.band}`} className="mt-3 text-[15px] font-semibold tracking-tight text-ink">
              {group.title}
            </h3>
            <p className="mt-0.5 text-xs font-medium text-ink-3">{group.range}</p>
            <p className="mt-2 min-h-[2.6rem] text-[13px] leading-snug text-ink-2">{group.text}</p>
            <ul className={cn("mt-4 grid gap-2", cols[group.band])}>
              {group.grades.map((grade) => (
                <li key={grade.n}>
                  <GradeTile grade={grade} unit={unitOf(grade.label, grade.n)} onNavigate={onNavigate} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-line pt-3">
        <p className="flex items-center gap-2 text-xs font-medium text-ink-3">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
          {data.available}
        </p>
        <FooterLink link={data.all} onNavigate={onNavigate} />
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   University: core courses
   -------------------------------------------------------------------------- */

const subjectIcon: Record<string, ComponentType<IconProps>> = {
  analysis: FunctionIcon,
  algebra: GridNineIcon,
  probability: DiceFiveIcon,
};

export function UniversityPanel({ data, labels, onNavigate }: PanelProps<"university">) {
  return (
    <div>
      <div className="flex items-center justify-between gap-4 pb-3">
        <p className="text-[13px] text-ink-2">{data.intro}</p>
        <SoonTag>{data.status}</SoonTag>
      </div>
      <ul className="-mx-2 grid gap-0.5">
        {data.items.map((item) => {
          const Icon = subjectIcon[item.key] ?? FunctionIcon;
          return (
            <li key={item.key}>
              <Link
                href={item.href}
                onClick={onNavigate}
                className="group flex items-center gap-4 rounded-xl p-2 transition-colors hover:bg-sunken"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-uni-soft text-uni transition-colors group-hover:bg-uni group-hover:text-white">
                  <Icon size={22} weight="regular" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold tracking-tight text-ink">{item.title}</span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-ink-3">{item.text}</span>
                </span>
                {item.soon && <span className="sr-only">({labels.soon})</span>}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-3 flex justify-end border-t border-line pt-3">
        <FooterLink link={data.all} onNavigate={onNavigate} />
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   Olympiad: a distinct night-and-gold card + resources
   -------------------------------------------------------------------------- */

export function OlympiadPanel({ data, labels, onNavigate }: PanelProps<"olympiad">) {
  return (
    <div className="grid grid-cols-[14rem_1fr] gap-4">
      <Link
        href={data.about.href}
        onClick={onNavigate}
        className="group relative flex flex-col overflow-hidden rounded-xl bg-night p-4 text-night-ink"
      >
        <span aria-hidden="true" className="bg-plot-night absolute inset-0" />
        <span className="relative grid size-10 place-items-center rounded-lg bg-gold text-night">
          <MedalIcon size={22} weight="fill" />
        </span>
        <span className="relative mt-auto pt-8 text-[15px] leading-tight font-semibold tracking-tight">
          {data.title}
        </span>
        <span className="relative mt-1.5 text-[13px] leading-snug text-night-ink-2">{data.text}</span>
        <span className="relative mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gold">
          {data.about.title}
          <ArrowRightIcon
            size={14}
            weight="bold"
            className="transition-transform duration-300 ease-(--ease-spring) group-hover:translate-x-0.5"
          />
        </span>
      </Link>

      <div className="flex flex-col">
        <div className="flex justify-end pb-1">
          <SoonTag>{data.status}</SoonTag>
        </div>
        <ul className="grid grid-cols-2 gap-1">
          {data.items.map((item) => (
            <li key={item.key}>
              <Link
                href={item.href}
                onClick={onNavigate}
                className="flex h-full flex-col rounded-xl p-3 transition-colors hover:bg-sunken"
              >
                <span className="text-[15px] font-semibold tracking-tight text-ink">{item.title}</span>
                <span className="mt-1 text-[13px] leading-snug text-ink-3">{item.text}</span>
                {item.soon && <span className="sr-only">({labels.soon})</span>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
