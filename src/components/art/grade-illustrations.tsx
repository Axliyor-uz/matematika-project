import { cn } from "@/lib/cn";

/*
 * One small illustration per grade, a single family:
 *   1–2  counting cubes and number blocks
 *   3–4  fractions and multiplication arrays
 *   5–6  ruler, set square and compasses
 *   7–9  expressions, coordinates, geometric diagrams
 *   10–11 functions and trigonometry
 * Same 120×96 canvas, same 2px outline, soft `art-*` colours (they follow the
 * theme), transparent background. Decorative: the card names the grade.
 * Parts inside <Move> shift a little when the surrounding card is hovered.
 */

const W = 120;
const H = 96;

function Frame({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      aria-hidden="true"
      focusable="false"
      fill="none"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(
        "h-full w-full overflow-visible transition-[filter,opacity] duration-300",
        muted && "opacity-55 grayscale",
      )}
    >
      <ellipse cx={60} cy={88} rx={40} ry={4} stroke="none" className="fill-art-shadow" />
      {children}
    </svg>
  );
}

/** A part that moves when the card (a `group`) is hovered or focused. */
function Move({ className, children, origin }: { className: string; children: React.ReactNode; origin?: string }) {
  return (
    <g
      style={origin ? { transformOrigin: origin, transformBox: "view-box" } : undefined}
      className={cn(
        "transition-transform duration-500 ease-(--ease-spring) motion-reduce:transition-none",
        !origin && "origin-center [transform-box:fill-box]",
        className,
      )}
    >
      {children}
    </g>
  );
}

const math = "font-math";

/** A cube seen slightly from above: front, top and side faces. */
function Cube({ x, y, s, front, top }: { x: number; y: number; s: number; front: string; top: string }) {
  const d = s * 0.3;
  return (
    <g>
      <path d={`M${x} ${y}L${x + d} ${y - d}H${x + s + d}L${x + s} ${y}Z`} className={cn(top, "stroke-art-line")} />
      <path d={`M${x + s} ${y}L${x + s + d} ${y - d}V${y + s - d}L${x + s} ${y + s}Z`} className={cn(front, "stroke-art-line")} />
      <rect x={x} y={y} width={s} height={s} rx={2} className={cn(front, "stroke-art-line")} />
    </g>
  );
}

const dot = (cx: number, cy: number, key?: number) => (
  <circle key={key} cx={cx} cy={cy} r={2.2} stroke="none" className="fill-art-line" />
);

/* 1 — three counting cubes with one, two and three dots */
function Grade1() {
  return (
    <>
      <Cube x={26} y={58} s={24} front="fill-art-coral-soft" top="fill-art-paper" />
      <Cube x={58} y={58} s={24} front="fill-art-sky-soft" top="fill-art-paper" />
      {dot(38, 70)}
      {[64, 76].map((x, i) => dot(x, 70, i))}
      <Move className="group-hover:-translate-y-2">
        <Cube x={42} y={27} s={24} front="fill-art-sun-soft" top="fill-art-paper" />
        {[
          [48, 33],
          [54, 39],
          [60, 45],
        ].map(([x, y], i) => dot(x, y, i))}
      </Move>
      <path d="M98 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" stroke="none" className="fill-art-sun" />
    </>
  );
}

/* 2 — a rod of five and two units make seven */
function Grade2() {
  return (
    <>
      <rect x={22} y={22} width={16} height={60} rx={3} className="fill-art-mint-2 stroke-art-line" />
      {[34, 46, 58, 70].map((y) => (
        <path key={y} d={`M22 ${y}H38`} className="stroke-art-line" strokeWidth={1.5} />
      ))}
      <rect x={48} y={64} width={18} height={18} rx={3} className="fill-art-sun-soft stroke-art-line" />
      <Move className="group-hover:-translate-x-1 group-hover:-translate-y-1.5">
        <rect x={72} y={64} width={18} height={18} rx={3} className="fill-art-sun-soft stroke-art-line" />
      </Move>
      <circle cx={88} cy={32} r={14} className="fill-art-sky-soft stroke-art-line" />
      <text x={88} y={38} textAnchor="middle" fontSize={17} fontWeight={700} stroke="none" className={cn("fill-art-line", math)}>
        7
      </text>
    </>
  );
}

/* 3 — three quarters of a circle; the last slice slides in on hover */
function Grade3() {
  const cx = 46;
  const cy = 52;
  const r = 26;
  return (
    <>
      <path d={`M${cx} ${cy}V${cy - r}A${r} ${r} 0 1 1 ${cx - r} ${cy}Z`} className="fill-art-coral-soft stroke-art-line" />
      <path d={`M${cx} ${cy}V${cy + r}M${cx} ${cy}H${cx + r}`} className="stroke-art-line" strokeWidth={1.5} />
      <Move className="translate-x-[-5px] translate-y-[-5px] group-hover:translate-x-0 group-hover:translate-y-0">
        <path d={`M${cx} ${cy}H${cx - r}A${r} ${r} 0 0 1 ${cx} ${cy - r}Z`} className="fill-art-paper stroke-art-line" strokeDasharray="4 4" />
      </Move>
      <text x={96} y={44} textAnchor="middle" fontSize={20} fontWeight={700} stroke="none" className={cn("fill-art-mint-4", math)}>
        ¾
      </text>
      <path d="M86 80L96 62L106 80Z" className="fill-art-sky-soft stroke-art-line" />
    </>
  );
}

/* 4 — a 3 × 4 array and a multiplication sign */
function Grade4() {
  return (
    <>
      <rect x={16} y={24} width={58} height={54} rx={8} className="fill-art-paper stroke-art-line" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3].map((c) => (
          <circle
            key={`${r}-${c}`}
            cx={27 + c * 12}
            cy={38 + r * 13}
            r={4}
            stroke="none"
            className={r === 1 ? "fill-art-sun" : "fill-art-mint-3"}
          />
        )),
      )}
      <Move className="group-hover:rotate-90">
        <circle cx={94} cy={36} r={13} className="fill-art-coral-soft stroke-art-line" />
        <path d="M89 31l10 10M99 31l-10 10" className="stroke-art-line" />
      </Move>
      <text x={94} y={76} textAnchor="middle" fontSize={16} fontWeight={700} stroke="none" className={cn("fill-art-line", math)}>
        12
      </text>
    </>
  );
}

/* 5 — a ruler over a set square */
function Grade5() {
  return (
    <>
      <path d="M30 80V30L80 80Z" className="fill-art-sky-soft stroke-art-line" />
      <path d="M38 72V50L60 72Z" className="fill-art-paper stroke-art-line" strokeWidth={1.5} />
      <Move className="group-hover:translate-x-2">
        <g transform="rotate(-20 72 50)">
          <rect x={34} y={42} width={78} height={18} rx={3} className="fill-art-sun-soft stroke-art-line" />
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M${42 + i * 8} 42V${i % 2 ? 48 : 52}`} className="stroke-art-line" strokeWidth={1.5} />
          ))}
        </g>
      </Move>
      <circle cx={98} cy={78} r={5} className="fill-art-coral stroke-art-line" strokeWidth={1.5} />
    </>
  );
}

/* 6 — compasses drawing an arc */
function Grade6() {
  return (
    <>
      <path d="M26 76A36 36 0 0 1 92 70" className="stroke-art-mint-3" strokeDasharray="5 5" />
      <Move className="group-hover:rotate-[8deg]" origin="58px 20px">
        <path d="M58 22L38 78" className="stroke-art-line" strokeWidth={3} />
        <path d="M58 22L80 74" className="stroke-art-line" strokeWidth={3} />
        <path d="M78 68L84 82L86 70Z" className="fill-art-coral stroke-art-line" strokeWidth={1.5} />
        <path d="M45 56H71" className="stroke-art-line" strokeWidth={1.5} />
        <circle cx={58} cy={20} r={7} className="fill-art-sun-soft stroke-art-line" />
        <path d="M58 13V7" className="stroke-art-line" />
      </Move>
      <circle cx={38} cy={80} r={2.5} stroke="none" className="fill-art-line" />
    </>
  );
}

/* 7 — an equation card with shapes as unknowns */
function Grade7() {
  return (
    <>
      <Move className="group-hover:-rotate-3">
        <g transform="rotate(-4 60 50)">
          <rect x={16} y={24} width={88} height={52} rx={8} className="fill-art-paper stroke-art-line" />
          <text x={60} y={48} textAnchor="middle" fontSize={17} fontStyle="italic" fontWeight={600} stroke="none" className={cn("fill-art-line", math)}>
            2x + 3
          </text>
          <text x={60} y={67} textAnchor="middle" fontSize={13} stroke="none" className={cn("fill-art-mint-4", math)}>
            = 11
          </text>
        </g>
      </Move>
      <rect x={92} y={12} width={14} height={14} rx={3} className="fill-art-sky-soft stroke-art-line" />
      <circle cx={18} cy={80} r={7} className="fill-art-sun-soft stroke-art-line" />
    </>
  );
}

/* 8 — a line through points on a coordinate plane */
function Grade8() {
  return (
    <>
      {[34, 48, 62, 76].map((x) => (
        <path key={`v${x}`} d={`M${x} 16V82`} className="stroke-art-mint-1" strokeWidth={1.5} />
      ))}
      {[28, 42, 56, 70].map((y) => (
        <path key={`h${y}`} d={`M18 ${y}H100`} className="stroke-art-mint-1" strokeWidth={1.5} />
      ))}
      <path d="M20 70H102M34 84V14" className="stroke-art-line" />
      <path d="M98 66l4 4-4 4M30 18l4-4 4 4" className="stroke-art-line" strokeWidth={1.5} />
      <path d="M24 78L94 24" className="stroke-art-mint-4" strokeWidth={3} />
      <circle cx={48} cy={60} r={4.5} className="fill-art-coral stroke-art-line" strokeWidth={1.5} />
      <Move className="group-hover:-translate-y-1 group-hover:translate-x-1">
        <circle cx={76} cy={38} r={4.5} className="fill-art-sun stroke-art-line" strokeWidth={1.5} />
      </Move>
    </>
  );
}

/* 9 — Pythagoras: squares on the two legs of a right triangle */
function Grade9() {
  return (
    <>
      <rect x={20} y={30} width={26} height={26} rx={2} className="fill-art-sun-soft stroke-art-line" />
      <rect x={46} y={56} width={32} height={30} rx={2} className="fill-art-sky-soft stroke-art-line" />
      <Move className="group-hover:-translate-y-1 group-hover:translate-x-1">
        <path d="M46 30V56H78Z" className="fill-art-mint-2 stroke-art-line" />
        <path d="M46 49H53V56" className="stroke-art-line" strokeWidth={1.5} />
      </Move>
      <text x={33} y={47} textAnchor="middle" fontSize={12} fontStyle="italic" fontWeight={600} stroke="none" className={cn("fill-art-line", math)}>
        a²
      </text>
      <text x={62} y={76} textAnchor="middle" fontSize={12} fontStyle="italic" fontWeight={600} stroke="none" className={cn("fill-art-line", math)}>
        b²
      </text>
      <text x={94} y={36} textAnchor="middle" fontSize={15} fontStyle="italic" fontWeight={600} stroke="none" className={cn("fill-art-mint-4", math)}>
        c²
      </text>
      <path d="M86 40L72 46" className="stroke-art-mint-3" strokeWidth={1.5} strokeDasharray="3 3" />
    </>
  );
}

/* 10 — a parabola with its vertex */
function Grade10() {
  return (
    <>
      <path d="M14 72H104M60 86V12" className="stroke-art-line" />
      <path d="M100 68l4 4-4 4M56 16l4-4 4 4" className="stroke-art-line" strokeWidth={1.5} />
      <path d="M28 20Q60 116 92 20" className="stroke-art-sky" strokeWidth={3} />
      <Move className="group-hover:-translate-y-1.5">
        <circle cx={60} cy={68} r={5} className="fill-art-coral stroke-art-line" strokeWidth={1.5} />
      </Move>
      <text x={96} y={44} textAnchor="middle" fontSize={14} fontStyle="italic" fontWeight={600} stroke="none" className={cn("fill-art-mint-4", math)}>
        f(x)
      </text>
    </>
  );
}

/* 11 — the unit circle and a sine wave */
function Grade11() {
  return (
    <>
      <circle cx={38} cy={50} r={24} className="fill-art-paper stroke-art-line" />
      <path d="M10 50H66M38 22V78" className="stroke-art-mint-2" strokeWidth={1.5} />
      <Move className="group-hover:-rotate-[25deg]" origin="38px 50px">
        <path d="M38 50L55 33" className="stroke-art-coral" strokeWidth={2.5} />
        <circle cx={55} cy={33} r={3.5} className="fill-art-coral stroke-art-line" strokeWidth={1.5} />
      </Move>
      <path d="M44 50A6 6 0 0 0 42.2 45.8" className="stroke-art-line" strokeWidth={1.5} />
      <path d="M66 50C72 30 78 30 84 50S96 70 102 50" className="stroke-art-sky" strokeWidth={3} />
      <text x={92} y={26} textAnchor="middle" fontSize={13} fontStyle="italic" fontWeight={600} stroke="none" className={cn("fill-art-mint-4", math)}>
        sin
      </text>
    </>
  );
}

const byGrade: Record<number, () => React.ReactElement> = {
  1: Grade1,
  2: Grade2,
  3: Grade3,
  4: Grade4,
  5: Grade5,
  6: Grade6,
  7: Grade7,
  8: Grade8,
  9: Grade9,
  10: Grade10,
  11: Grade11,
};

/** The illustration for a grade (1–11). `muted` greys it out for grades that are not ready. */
export function GradeIllustration({ grade, muted }: { grade: number; muted?: boolean }) {
  const Drawing = byGrade[grade] ?? Grade1;
  return (
    <Frame muted={muted}>
      <Drawing />
    </Frame>
  );
}
