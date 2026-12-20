import type { ComponentType } from "react";
import { cn } from "@/lib/cn";
import { Glyph, move, soft, tone, type GlyphProps } from "./module-glyphs";

/*
 * Glyphs for the teacher area: one per sidebar section, plus the library's
 * shelves. Same drawing rules as the homepage module glyphs (48-unit grid,
 * white on a coloured tile, one part that moves when the card is hovered).
 */

const star = (cx: number, cy: number, R: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const d = i % 2 ? r : R;
    return `${(cx + d * Math.cos(a)).toFixed(2)},${(cy + d * Math.sin(a)).toFixed(2)}`;
  }).join(" ");

/** Maktabgacha: an abacus; the middle beads slide across. */
function Kindergarten({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <rect x="7" y="8" width="34" height="31" rx="4" {...soft} />
      <path d="M7 16.5h34M7 24h34M7 31.5h34" strokeWidth={1.8} opacity={0.8} />
      <g fill="currentColor" stroke="none">
        <circle cx="13" cy="16.5" r="3" />
        <circle cx="19.5" cy="16.5" r="3" />
        <g className={cn(move, "group-hover:translate-x-2.5")}>
          <circle cx="13" cy="24" r="3" />
          <circle cx="19.5" cy="24" r="3" />
          <circle cx="26" cy="24" r="3" />
        </g>
        <circle cx="13" cy="31.5" r="3" />
      </g>
      <path d="M5 43h38" />
    </Glyph>
  );
}

/** Maktab: a school bag that hops on hover. */
function School({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <g
        className={cn(
          move,
          "origin-bottom group-hover:-translate-y-1 group-hover:-rotate-6",
        )}
      >
        <path d="M19 13V9.5A2.5 2.5 0 0 1 21.5 7h5A2.5 2.5 0 0 1 29 9.5V13" />
        <path
          d="M12 23a12 12 0 0 1 24 0v14a5 5 0 0 1-5 5H17a5 5 0 0 1-5-5z"
          {...soft}
        />
        <path d="M12 25h24" strokeWidth={2.2} />
        <rect x="17.5" y="29" width="13" height="8" rx="2.5" />
        <path d="M24 29v3" strokeWidth={2.2} />
      </g>
    </Glyph>
  );
}

/** Universitet: a graduation cap; the tassel swings. */
function University({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <path d="M12 23v8c0 3.2 5.4 5.8 12 5.8s12-2.6 12-5.8v-8" {...soft} />
      <path
        d="M24 9l20 9.5L24 28 4 18.5z"
        fill="currentColor"
        fillOpacity={0.35}
      />
      <g
        style={{ transformOrigin: "39px 21px" }}
        className="transition-transform duration-500 ease-(--ease-spring) [transform-box:view-box] group-hover:rotate-[18deg] motion-reduce:transition-none"
      >
        <path d="M39 21v10" strokeWidth={2.2} />
        <circle cx="39" cy="33" r="2.4" fill="currentColor" stroke="none" />
      </g>
    </Glyph>
  );
}

/** IMO: a medal on its ribbon; it swings on hover. */
function Imo({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <g
        style={{ transformOrigin: "24px 5px" }}
        className="transition-transform duration-600 ease-(--ease-spring) [transform-box:view-box] group-hover:-rotate-[10deg] motion-reduce:transition-none"
      >
        <path d="M15 5l6.5 15.5M33 5l-6.5 15.5" strokeWidth={3} />
        <circle cx="24" cy="30" r="11.5" {...soft} />
        <circle cx="24" cy="30" r="7.5" strokeWidth={2} opacity={0.75} />
        <polygon
          points={star(24, 30, 5, 2.1)}
          fill="currentColor"
          strokeWidth={1}
        />
      </g>
    </Glyph>
  );
}

/** SAT: an answer sheet; the picked bubbles pop. */
function Sat({ className }: GlyphProps) {
  const cols = [16.5, 22.5, 28.5, 34.5];
  const rows = [
    { y: 18, pick: 1 },
    { y: 26, pick: 3 },
    { y: 34, pick: 0 },
  ];
  return (
    <Glyph className={className}>
      <rect x="9" y="5" width="30" height="38" rx="4.5" {...soft} />
      <path d="M15 11.5h11" strokeWidth={2.6} />
      {rows.map((row, ri) =>
        cols.map((x, ci) =>
          ci === row.pick ? (
            <circle
              key={`${ri}-${ci}`}
              cx={x}
              cy={row.y}
              r="2.6"
              fill="currentColor"
              stroke="none"
              style={{ transitionDelay: `${ri * 70}ms` }}
              className={cn(move, "origin-center group-hover:scale-135")}
            />
          ) : (
            <circle
              key={`${ri}-${ci}`}
              cx={x}
              cy={row.y}
              r="2.3"
              strokeWidth={1.7}
              opacity={0.8}
            />
          ),
        ),
      )}
    </Glyph>
  );
}

/** Milliy sertifikat: a certificate with a seal that turns. */
function Certificate({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <rect x="4" y="8" width="40" height="27" rx="3.5" {...soft} />
      <path d="M10 15.5h20M10 21h13" strokeWidth={2.2} />
      <path d="M31.5 33l-1.8 9.5 4.3-2.4 4.3 2.4-1.8-9.5" fill={tone} />
      <g
        className={cn(
          move,
          "origin-center group-hover:scale-110 group-hover:rotate-[20deg]",
        )}
      >
        <circle cx="34" cy="28" r="6.5" fill="currentColor" stroke="none" />
        <path d="M31.2 28.2l1.9 1.9 3.8-4" stroke={tone} strokeWidth={2.3} />
      </g>
    </Glyph>
  );
}

/** Doskada oʻyinlar: a whiteboard on a stand with a die that rolls on hover. */
function BoardGames({ className }: GlyphProps) {
  const pips: [number, number][] = [
    [20.2, 13.7],
    [27.8, 13.7],
    [24, 18],
    [20.2, 22.3],
    [27.8, 22.3],
  ];
  return (
    <Glyph className={className}>
      <rect x="5" y="5" width="38" height="27" rx="3.5" {...soft} />
      <path d="M16 32l-4.5 10M32 32l4.5 10M24 32v5" />
      <g
        style={{ transformOrigin: "24px 18px" }}
        className="transition-transform duration-600 ease-(--ease-spring) [transform-box:view-box] group-hover:rotate-[90deg] motion-reduce:transition-none"
      >
        <rect
          x="16"
          y="10"
          width="16"
          height="16"
          rx="3.5"
          fill="currentColor"
          stroke="none"
        />
        {pips.map(([cx, cy]) => (
          <circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r="1.6"
            fill={tone}
            stroke="none"
          />
        ))}
      </g>
    </Glyph>
  );
}

/** Kutubxona: books on a shelf; the last one leans further. */
function Library({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <rect x="8" y="9" width="8" height="30" rx="1.8" {...soft} />
      <path d="M8 14.5h8M8 33h8" strokeWidth={2} />
      <rect x="18" y="14" width="8" height="25" rx="1.8" {...soft} />
      <path d="M18 19h8" strokeWidth={2} />
      <g
        style={{ transformOrigin: "36px 39px" }}
        className="rotate-[12deg] transition-transform duration-500 ease-(--ease-spring) [transform-box:view-box] group-hover:rotate-[24deg] motion-reduce:transition-none"
      >
        <rect
          x="29"
          y="11"
          width="8"
          height="28"
          rx="1.8"
          fill="currentColor"
          fillOpacity={0.4}
        />
        <path d="M29 16h8" strokeWidth={2} />
      </g>
      <path d="M4 39.5h40" />
    </Glyph>
  );
}

/** Sinflarim: a class — a teacher in front, pupils on either side. */
function Classes({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <g opacity={0.75} className={cn(move, "group-hover:-translate-y-0.5")}>
        <circle cx="11.5" cy="19" r="4" />
        <path d="M3.5 37a8 8 0 0 1 12.6-6.5" />
        <circle cx="36.5" cy="19" r="4" />
        <path d="M44.5 37a8 8 0 0 0-12.6-6.5" />
      </g>
      <circle
        cx="24"
        cy="15"
        r="5.5"
        fill="currentColor"
        stroke="none"
        className={cn(move, "origin-center group-hover:-translate-y-1")}
      />
      <path d="M13 40a11 11 0 0 1 22 0z" {...soft} />
    </Glyph>
  );
}

/* Library shelves */

/** Adabiyotlar: a stack of books; the top one slides out. */
function Literature({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <rect x="7" y="32" width="34" height="8" rx="2" {...soft} />
      <rect x="10" y="23" width="29" height="8" rx="2" {...soft} />
      <path d="M14 23v8M36 32v8" strokeWidth={2} />
      <g
        className={cn(
          move,
          "group-hover:translate-x-1.5 group-hover:-rotate-3",
        )}
      >
        <rect
          x="8"
          y="14"
          width="30"
          height="8"
          rx="2"
          fill="currentColor"
          fillOpacity={0.4}
        />
        <path d="M33 14v8" strokeWidth={2} />
      </g>
    </Glyph>
  );
}

/** Darsliklar: a textbook with a triangle and a circle on its cover. */
function Textbooks({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <g className={cn(move, "origin-bottom group-hover:-rotate-6")}>
        <path
          d="M13 6h22a3 3 0 0 1 3 3v30a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z"
          {...soft}
        />
        <path d="M16 6v36" />
        <circle cx="28.5" cy="17" r="4.5" fill="currentColor" stroke="none" />
        <path d="M22 33l5-8.5 5 8.5z" strokeWidth={2.2} />
      </g>
    </Glyph>
  );
}

/** Qoʻllanmalar: a guide's bright idea — a light bulb that lights up. */
function Guides({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <path
        d="M24 7a11 11 0 0 0-6.6 19.8c1.1.9 1.6 2 1.6 3.3V31h10v-.9c0-1.3.5-2.4 1.6-3.3A11 11 0 0 0 24 7z"
        {...soft}
        className="transition-[fill-opacity] duration-300 group-hover:[fill-opacity:0.6]"
      />
      <path d="M19.5 36h9M21 41h6" />
      <path d="M20.5 20l3.5 3.5 3.5-3.5M24 23.5V31" strokeWidth={2} />
      <path
        d="M24 1.5v1.5M38 8l-1.4 1.4M10 8l1.4 1.4M43 21h-2M7 21H5"
        strokeWidth={2.2}
        className="opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none"
      />
    </Glyph>
  );
}

/** Maqolalar: a journal page with a figure and columns of text. */
function Articles({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <g className={cn(move, "group-hover:-translate-y-1")}>
        <rect x="8" y="5" width="32" height="38" rx="4.5" {...soft} />
        <path d="M14 12.5h20" strokeWidth={3} />
        <rect
          x="14"
          y="18"
          width="10"
          height="9"
          rx="1.8"
          fill="currentColor"
          stroke="none"
        />
        <path
          d="M27.5 19.5h6.5M27.5 25h6.5M14 32.5h20M14 37.5h13"
          strokeWidth={2}
        />
      </g>
    </Glyph>
  );
}

/** Misollar yechish: a worksheet of sums; the check mark pops in on hover. */
function Practice({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <rect x="8" y="5" width="32" height="38" rx="4.5" {...soft} />
      <path d="M14 13.5h4M16 11.5v4M24 13.5h4" strokeWidth={2.2} />
      <path d="M14 23h4M24 22h4M24 24h4" strokeWidth={2.2} />
      <path d="M14 33h10" strokeWidth={2} opacity={0.8} />
      <g className={cn(move, "origin-center group-hover:-translate-y-0.5 group-hover:scale-110")}>
        <circle cx="33" cy="34" r="6.5" fill="currentColor" stroke="none" />
        <path d="M30.2 34.2l2 2 3.8-4" stroke={tone} strokeWidth={2.2} />
      </g>
    </Glyph>
  );
}

export type TeacherGlyphKey =
  | "kindergarten"
  | "school"
  | "university"
  | "imo"
  | "sat"
  | "certificate"
  | "boardGames"
  | "library"
  | "classes"
  | "practice"
  | "literature"
  | "textbooks"
  | "guides"
  | "articles";

export const teacherGlyphs: Record<
  TeacherGlyphKey,
  ComponentType<GlyphProps>
> = {
  kindergarten: Kindergarten,
  school: School,
  university: University,
  imo: Imo,
  sat: Sat,
  certificate: Certificate,
  boardGames: BoardGames,
  library: Library,
  classes: Classes,
  practice: Practice,
  literature: Literature,
  textbooks: Textbooks,
  guides: Guides,
  articles: Articles,
};
