"use client";

import type { Color } from "@/games/grade-1/pic";
import { palette, Picture } from "@/components/lesson/picture";
import { cn } from "@/lib/cn";

/* Drawings used only by the grade 1 textbook lessons. */

const star = (x: number, y: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const d = i % 2 ? r * 0.42 : r;
    return `${(x + d * Math.cos(a)).toFixed(2)},${(y + d * Math.sin(a)).toFixed(2)}`;
  }).join(" ");

/** The State Flag of the Republic of Uzbekistan. */
export function Flag({ label, className }: { label: string; className?: string }) {
  // Twelve stars in three rows of 3, 4 and 5, right of the crescent.
  const stars = [
    [3, 10],
    [4, 19],
    [5, 28],
  ].flatMap(([n, y]) => Array.from({ length: n }, (_, i) => [74 - (n - 1 - i) * 9, y]));
  return (
    <svg viewBox="0 0 200 100" role="img" aria-label={label} className={cn("rounded-md shadow-[0_4px_0_var(--color-book-line)]", className)}>
      <rect width="200" height="100" fill="#fff" />
      <rect width="200" height="32" fill="#0099b5" />
      <rect y="32" width="200" height="2" fill="#ce1126" />
      <rect y="66" width="200" height="2" fill="#ce1126" />
      <rect y="68" width="200" height="32" fill="#1eb53a" />
      <circle cx="24" cy="17" r="11" fill="#fff" />
      <circle cx="28" cy="17" r="10" fill="#0099b5" />
      {stars.map(([x, y]) => (
        <polygon key={`${x}-${y}`} points={star(x, y, 3.4)} fill="#fff" />
      ))}
    </svg>
  );
}

/** A tree stump with `rings` year rings. */
export function Stump({ rings, className }: { rings: number; className?: string }) {
  return (
    <svg viewBox="0 0 120 96" aria-hidden="true" className={className}>
      <path d="M8 34V74Q4 84 0 88H24Q40 82 60 84Q80 82 96 88H120Q114 84 112 74V34Z" fill="#8b5a2b" />
      <ellipse cx="60" cy="34" rx="52" ry="26" fill="#f0cf98" stroke="#8b5a2b" strokeWidth="3" />
      {Array.from({ length: rings - 1 }, (_, k) => {
        const f = (k + 1) / rings;
        return <ellipse key={k} cx="60" cy="34" rx={50 * f} ry={24 * f} fill="none" stroke="#b07a3e" strokeWidth="2" />;
      })}
      <circle cx="60" cy="34" r="2" fill="#b07a3e" />
    </svg>
  );
}

/** Cubes stacked into a tower; `rows` go from the bottom up. */
export function CubeTower({ rows, label, className }: { rows: Color[][]; label: string; className?: string }) {
  const s = 30;
  const d = 9; // depth of the top and the side
  const widest = Math.max(...rows.map((r) => r.length));
  const W = widest * s + d + 4;
  const H = rows.length * s + d + 4;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className={className}>
      {rows.map((row, r) =>
        row.map((color, i) => {
          const c = palette[color];
          const x = 2 + ((widest - row.length) * s) / 2 + i * s;
          const y = H - 2 - (r + 1) * s;
          return (
            <g key={`${r}-${i}`} stroke={c.dark} strokeWidth="1.5" strokeLinejoin="round">
              <path d={`M${x} ${y}l${d} ${-d}h${s}l${-d} ${d}z`} fill={c.light} />
              <path d={`M${x + s} ${y}l${d} ${-d}v${s}l${-d} ${d}z`} fill={c.dark} />
              <rect x={x} y={y} width={s} height={s} fill={c.base} />
            </g>
          );
        }),
      )}
    </svg>
  );
}

/** A ring (halqa); `thick` from 0 (narrow) to 1 (wide). */
export function Ring({ thick, className }: { thick: number; className?: string }) {
  const w = 5 + thick * 20;
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
      <circle cx="50" cy="50" r={46 - w / 2} fill="none" stroke="#9aa5b4" strokeWidth={w + 3} />
      <circle cx="50" cy="50" r={46 - w / 2} fill="none" stroke="#fff" strokeWidth={w} />
    </svg>
  );
}

/** One ring of a toy pyramid, seen from the side; `width` 0–1. */
export function Disc({ width, color, className }: { width: number; color: Color; className?: string }) {
  const c = palette[color];
  const w = 30 + width * 66;
  return (
    <svg viewBox="0 0 100 40" aria-hidden="true" className={className}>
      <rect x={50 - w / 2} y="10" width={w} height="20" rx="10" fill={c.base} stroke={c.dark} strokeWidth="2" />
      <rect x={50 - w / 2 + 6} y="13" width={w * 0.4} height="4" rx="2" fill={c.light} />
    </svg>
  );
}

/** A toy pyramid (rings on a stick), for counting. */
export function ToyPyramid({ className }: { className?: string }) {
  const rings: Color[] = ["purple", "blue", "green", "yellow", "orange", "red"];
  return (
    <svg viewBox="0 0 60 70" aria-hidden="true" className={className}>
      {rings.map((color, i) => {
        const w = 56 - i * 8;
        return <rect key={color} x={30 - w / 2} y={62 - i * 9} width={w} height="8" rx="4" fill={palette[color].base} stroke={palette[color].dark} strokeWidth="1" />;
      })}
      <circle cx="30" cy="5" r="5" fill={palette.red.base} />
    </svg>
  );
}

/** Nine train cars; `marks` puts a child on some of them (car index → picture). */
export function Train({ colors, marks = {}, label }: { colors: Color[]; marks?: Record<number, "girl" | "boy">; label: string }) {
  return (
    <div role="img" aria-label={label} className="grid w-full grid-cols-9 items-end gap-1 sm:gap-2">
      {colors.map((color, i) => (
        <div key={i} className="relative pt-6">
          {marks[i] && <Picture pic={{ kind: "thing", thing: marks[i] }} className="absolute top-0 left-1/2 size-7 -translate-x-1/2 sm:size-9" />}
          <Picture pic={{ kind: "car", color }} className="w-full" />
        </div>
      ))}
    </div>
  );
}

/** Empty place with a question mark, at the end of a pattern. */
export function Missing({ className }: { className?: string }) {
  return (
    <span className={cn("grid place-items-center rounded-2xl border-2 border-dashed border-book-orange font-book text-4xl font-black text-book-orange", className)}>
      ?
    </span>
  );
}
