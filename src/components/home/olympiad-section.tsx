import { CaretDownIcon, MedalIcon } from "@phosphor-icons/react/ssr";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { MathText } from "./math";
import { ArrowLink, Container } from "./primitives";

/* ---- Incircle construction, computed (not eyeballed) ------------------- */

type P = { x: number; y: number };
const A: P = { x: 34, y: 262 };
const B: P = { x: 356, y: 262 };
const C: P = { x: 236, y: 34 };
const dist = (p: P, q: P) => Math.hypot(p.x - q.x, p.y - q.y);
const a = dist(B, C);
const b = dist(C, A);
const c = dist(A, B);
const s = (a + b + c) / 2;
const I: P = { x: (a * A.x + b * B.x + c * C.x) / (2 * s), y: (a * A.y + b * B.y + c * C.y) / (2 * s) };
const r = Math.sqrt(((s - a) * (s - b) * (s - c)) / s);
/** Foot of the perpendicular from I to segment PQ: where the incircle touches it. */
const foot = (p: P, q: P): P => {
  const dx = q.x - p.x;
  const dy = q.y - p.y;
  const t = ((I.x - p.x) * dx + (I.y - p.y) * dy) / (dx * dx + dy * dy);
  return { x: p.x + t * dx, y: p.y + t * dy };
};
const touch = [foot(B, C), foot(C, A), foot(A, B)];
const f = (n: number) => n.toFixed(1);

function IncircleFigure({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 390 300" role="img" aria-label={label} className="h-auto w-full">
      {/* Bisectors */}
      <g className="stroke-night-ink/30" strokeWidth="1" strokeDasharray="3 5">
        {[A, B, C].map((v, i) => (
          <line key={i} x1={f(v.x)} y1={f(v.y)} x2={f(I.x)} y2={f(I.y)} />
        ))}
      </g>
      {/* Radii to the touch points */}
      <g className="stroke-gold/60" strokeWidth="1">
        {touch.map((p, i) => (
          <line key={i} x1={f(I.x)} y1={f(I.y)} x2={f(p.x)} y2={f(p.y)} />
        ))}
      </g>
      {/* Triangle */}
      <path
        d={`M${A.x},${A.y} L${B.x},${B.y} L${C.x},${C.y} Z`}
        fill="none"
        className="stroke-night-ink"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      {/* Incircle */}
      <circle cx={f(I.x)} cy={f(I.y)} r={f(r)} fill="none" className="stroke-gold" strokeWidth="2.25" />
      {touch.map((p, i) => (
        <circle key={i} cx={f(p.x)} cy={f(p.y)} r="3.5" className="fill-gold" />
      ))}
      <circle cx={f(I.x)} cy={f(I.y)} r="3.5" className="fill-night-ink" />
      {/* Labels */}
      <g className="fill-night-ink font-math" fontSize="20" fontStyle="italic">
        <text x={A.x - 6} y={A.y + 26}>A</text>
        <text x={B.x - 6} y={B.y + 26}>B</text>
        <text x={C.x - 6} y={C.y - 12}>C</text>
        <text x={f(I.x + 9)} y={f(I.y - 9)} fontSize="18">I</text>
        <text x={f(I.x - r / 2 - 4)} y={f(I.y + r / 2 + 2)} fontSize="16" className="fill-gold">r</text>
      </g>
    </svg>
  );
}

/* ---- Section ------------------------------------------------------------ */

export function OlympiadSection({ t, locale }: { t: Dictionary; locale: Locale }) {
  const o = t.home.olympiad;

  return (
    <section id="olympiad" aria-labelledby="olympiad-title" className="py-20 lg:py-28">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-night text-night-ink [&_:focus-visible]:outline-gold">
          <div aria-hidden="true" className="bg-plot-night absolute inset-0 -z-10" />

          <div className="grid gap-12 p-6 sm:p-10 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:p-14">
            <div className="flex flex-col">
              <p className="inline-flex items-center gap-2 self-start rounded-full bg-gold py-1 pr-3 pl-1.5 text-eyebrow text-night">
                <span className="grid size-5 place-items-center rounded-full bg-night/10">
                  <MedalIcon size={13} weight="fill" />
                </span>
                {o.eyebrow}
              </p>
              <h2 id="olympiad-title" className="mt-6 text-title text-balance text-white">
                {o.title}
              </h2>
              <p className="mt-5 max-w-lg text-lead text-pretty text-night-ink-2">{o.text}</p>

              <p className="mt-10 text-xs font-semibold text-night-ink-2">{o.areasLabel}</p>
              <ul className="mt-3 grid grid-cols-2 border-t border-night-line">
                {o.areas.map((area, i) => (
                  <li
                    key={area}
                    className="flex items-baseline gap-3 border-b border-night-line py-3.5 text-[15px] font-medium odd:pr-4 even:border-l even:pl-4"
                  >
                    <span className="font-math text-sm text-gold tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    {area}
                  </li>
                ))}
              </ul>

              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 lg:mt-auto lg:pt-10">
                <span className="inline-flex h-7 items-center gap-2 rounded-full bg-night-2 px-3 text-xs font-semibold text-night-ink-2 ring-1 ring-night-line">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-gold" />
                  {o.status}
                </span>
                <ArrowLink href={`/${locale}/school`} className="text-gold hover:text-white">
                  {o.cta}
                </ArrowLink>
              </div>
            </div>

            <div className="flex flex-col gap-5">
              <div className="mx-auto w-full max-w-md px-2">
                <IncircleFigure label={o.figure} />
              </div>

              <div className="rounded-2xl bg-night-2 p-5 ring-1 ring-night-line sm:p-6">
                <p className="text-xs font-semibold text-gold">{o.problemLabel}</p>
                <p className="mt-2.5 text-[17px] leading-relaxed text-white">
                  <MathText>{o.problem}</MathText>
                </p>
                <details className="group mt-4 border-t border-night-line pt-3">
                  <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-md text-sm font-semibold text-night-ink-2 transition-colors select-none hover:text-white">
                    {o.hintLabel}
                    <CaretDownIcon size={12} weight="bold" className="transition-transform duration-300 group-open:rotate-180" />
                  </summary>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-night-ink-2">
                    <MathText>{o.hint}</MathText>
                  </p>
                </details>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
