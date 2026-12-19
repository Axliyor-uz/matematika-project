"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowsClockwiseIcon, CheckIcon, MinusIcon, PlusIcon, XIcon } from "@phosphor-icons/react";
import { assemble, maxPerModule, suggestedMinutes } from "@/content/sat/engine";
import { satDomains, satQuestionsFor } from "@/content/sat/questions";
import type { SatDomain, SatTest } from "@/content/sat/types";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { cn } from "@/lib/cn";
import { difficultyLevel, domainTone } from "./meta";
import { pillButton } from "./modal";
import { Pips } from "./pips";

type Labels = Dictionary["teacher"]["sat"];

/**
 * Build an adaptive test from the bank: choose domains, length and time, see
 * the three modules it makes, reshuffle until it looks right, save.
 */
export function SatBuilder({
  onClose,
  onSave,
  labels: L,
  domainTitle,
}: {
  onClose: () => void;
  onSave: (test: SatTest) => void;
  labels: Labels;
  domainTitle: Record<SatDomain, string>;
}) {
  const [name, setName] = useState("");
  const [domains, setDomains] = useState<SatDomain[]>([...satDomains]);
  const [perModule, setPerModule] = useState(10);
  const [minutes, setMinutes] = useState<number | null>(null);
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const max = maxPerModule(domains);
  const n = Math.min(perModule, max);
  const mins = minutes ?? suggestedMinutes(n);
  const built = useMemo(() => (domains.length ? assemble(domains, n, seed) : null), [domains, n, seed]);

  const toggle = (d: SatDomain) =>
    setDomains((list) => (list.includes(d) ? (list.length > 1 ? list.filter((x) => x !== d) : list) : [...list, d]));

  const save = () => {
    if (!built) return;
    onSave({
      id: `t-${Date.now().toString(36)}`,
      title: name.trim() || L.builder.defaultName,
      kind: "custom",
      domains: satDomains.filter((d) => domains.includes(d)),
      minutes: mins,
      createdAt: Date.now(),
      ...built,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex animate-in items-end justify-center bg-ink/35 backdrop-blur-[2px] duration-150 fade-in-0 sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sat-builder-title"
        className="flex max-h-[94dvh] w-full max-w-4xl animate-in flex-col overflow-hidden rounded-t-[1.75rem] bg-surface shadow-pop ring-1 ring-line duration-200 slide-in-from-bottom-4 sm:rounded-[1.75rem]"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-7">
          <h2 id="sat-builder-title" className="text-lg font-semibold tracking-tight text-ink">{L.builder.title}</h2>
          <button type="button" onClick={onClose} aria-label={L.builder.cancel} className="grid size-9 place-items-center rounded-full text-ink-2 hover:bg-sunken">
            <XIcon size={17} weight="bold" />
          </button>
        </div>

        <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[22rem_minmax(0,1fr)]">
          {/* Settings */}
          <div className="space-y-6 border-line p-5 sm:p-7 lg:border-r">
            <label className="block">
              <span className="text-sm font-semibold text-ink">{L.builder.name}</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, 60))}
                placeholder={L.builder.namePlaceholder}
                autoFocus
                className="mt-2 h-11 w-full rounded-xl bg-paper px-3.5 text-[15px] text-ink ring-1 ring-line-strong outline-none placeholder:text-ink-4 focus:ring-2 focus:ring-brand"
              />
            </label>

            <fieldset>
              <legend className="text-sm font-semibold text-ink">{L.builder.domains}</legend>
              <div className="mt-2 grid gap-2">
                {satDomains.map((d) => {
                  const on = domains.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggle(d)}
                      aria-pressed={on}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium ring-1 transition-[background-color,box-shadow]",
                        on ? "bg-brand-tint text-ink ring-brand/40" : "text-ink-3 ring-line hover:bg-sunken",
                      )}
                    >
                      <span className={cn("grid size-5 shrink-0 place-items-center rounded-md transition-colors", on ? "bg-brand text-on-brand" : "ring-1 ring-line-strong")}>
                        {on && <CheckIcon size={12} weight="bold" />}
                      </span>
                      <span className={cn("size-2.5 shrink-0 rounded-full", domainTone[d].dot)} />
                      {domainTitle[d]}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <Stepper
              label={L.builder.perModule}
              hint={L.builder.max.replace("{n}", String(max))}
              value={n}
              min={2}
              max={max}
              onChange={setPerModule}
            />
            <Stepper
              label={L.builder.minutes}
              hint={L.builder.minutesUnit}
              value={mins}
              min={3}
              max={60}
              onChange={(v) => setMinutes(v)}
            />
          </div>

          {/* Preview */}
          <div className="bg-paper/60 p-5 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-ink">{L.builder.modules}</h3>
              <button type="button" onClick={() => setSeed((s) => s + 1)} className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-brand hover:bg-brand-tint">
                <ArrowsClockwiseIcon size={15} weight="bold" /> {L.builder.shuffle}
              </button>
            </div>
            {built && (
              <>
                <div className="mt-3 grid gap-3 md:grid-cols-3">
                  {([
                    ["module1", L.builder.module1],
                    ["easier", L.builder.easier],
                    ["harder", L.builder.harder],
                  ] as const).map(([key, title]) => (
                    <div key={key} className="rounded-2xl bg-surface p-3 ring-1 ring-line">
                      <p className="px-1 pb-2 text-[13px] font-semibold text-ink-2">{title}</p>
                      <ol className="space-y-1">
                        {satQuestionsFor(built[key]).map((q, i) => (
                          <li key={q.id} className="flex items-center gap-2 rounded-lg px-1.5 py-1 text-[12.5px] text-ink-2">
                            <span className="w-4 text-right text-ink-4 tabular-nums">{i + 1}</span>
                            <span className={cn("size-2 shrink-0 rounded-full", domainTone[q.domain].dot)} />
                            <span className="min-w-0 flex-1 truncate">{q.skill}</span>
                            <Pips level={difficultyLevel[q.difficulty]} />
                          </li>
                        ))}
                      </ol>
                    </div>
                  ))}
                </div>
                <p className="mt-4 rounded-xl bg-surface px-4 py-3 text-[13.5px] leading-relaxed text-ink-2 ring-1 ring-line">
                  {L.builder.routing.replace("{n}", String(built.threshold))}
                </p>
              </>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-line px-5 py-4 sm:px-7">
          <button type="button" onClick={onClose} className={pillButton.soft}>{L.builder.cancel}</button>
          <button type="button" onClick={save} disabled={!built} className={pillButton.primary}>
            <CheckIcon size={16} weight="bold" /> {L.builder.save}
          </button>
        </div>
      </div>
    </div>
  );
}

function Stepper({
  label,
  hint,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  const btn = "grid size-10 place-items-center rounded-full text-ink-2 ring-1 ring-line-strong hover:bg-sunken disabled:opacity-35";
  return (
    <div>
      <p className="text-sm font-semibold text-ink">{label}</p>
      <div className="mt-2 flex items-center gap-3">
        <button type="button" className={btn} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="−">
          <MinusIcon size={15} weight="bold" />
        </button>
        <span className="min-w-10 text-center text-2xl font-semibold text-ink tabular-nums">{value}</span>
        <button type="button" className={btn} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="+">
          <PlusIcon size={15} weight="bold" />
        </button>
        <span className="text-sm text-ink-3">{hint}</span>
      </div>
    </div>
  );
}
