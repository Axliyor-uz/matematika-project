import Link from "next/link";
import { ChalkboardTeacherIcon, StudentIcon } from "@phosphor-icons/react/ssr";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { cn } from "@/lib/cn";
import { pill } from "@/lib/pill";
import { routes } from "@/lib/routes";
import { Bob } from "@/components/art/shared";
import { Container } from "./primitives";

const symbols = [
  { glyph: "π", x: 150, y: 120, size: 54, delay: -800 },
  { glyph: "∑", x: 1050, y: 110, size: 50, delay: -2600 },
  { glyph: "√", x: 250, y: 320, size: 44, delay: -4100 },
  { glyph: "∞", x: 960, y: 318, size: 46, delay: -1700 },
];

/** Rings rising from below and a few drifting symbols, drawn in the night palette. */
function Backdrop() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1200 400"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 -z-10 size-full"
    >
      <g fill="none" className="stroke-night-line" strokeWidth={1.5}>
        {[170, 290, 410, 530].map((r) => (
          <circle key={r} cx={600} cy={520} r={r} />
        ))}
      </g>
      {symbols.map((s) => (
        <Bob key={s.glyph} delay={s.delay}>
          <text x={s.x} y={s.y} textAnchor="middle" fontSize={s.size} fontStyle="italic" className="fill-night-line font-math">
            {s.glyph}
          </text>
        </Bob>
      ))}
    </svg>
  );
}

/** Closing call to action before the footer. */
export function CtaSection({ t, locale }: { t: Dictionary; locale: Locale }) {
  const c = t.home.cta;

  return (
    <section aria-labelledby="cta-title" className="py-20 lg:py-28">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-night px-6 py-16 text-center sm:px-12 lg:py-24">
          <Backdrop />
          <h2 id="cta-title" className="mx-auto max-w-2xl text-title text-balance text-night-ink">
            {c.title}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lead text-pretty text-night-ink-2">{c.text}</p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href={routes.role(locale, "teacher")}
              className={cn(
                pill.base,
                pill.lg,
                "bg-night-ink text-night shadow-[0_3px_0_0_var(--color-night-ink-2)] hover:bg-night-ink/90 active:translate-y-[2px] active:shadow-[0_1px_0_0_var(--color-night-ink-2)]",
              )}
            >
              <ChalkboardTeacherIcon aria-hidden="true" size={20} weight="duotone" />
              {c.teacher}
            </Link>
            <Link
              href={routes.role(locale, "student")}
              className={cn(pill.base, pill.lg, "text-night-ink ring-1 ring-night-line hover:bg-night-2")}
            >
              <StudentIcon aria-hidden="true" size={20} weight="duotone" />
              {c.student}
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
