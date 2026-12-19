import type { ComponentType, ReactNode } from "react";
import { cn } from "@/lib/cn";

/*
 * Glyphs for the homepage module cards. Drawn on a 48-unit grid in
 * currentColor (white on the tile), with a translucent fill for depth.
 * Each has one small part that moves when the card (`group`) is hovered.
 * The tile's own colour is read from --tone, so cut-outs match the tile.
 */

/** A part that moves on hover; transforms around its own box unless told otherwise. */
export const move =
  "transition-transform duration-500 ease-(--ease-spring) [transform-box:fill-box] motion-reduce:transition-none";
export const soft = { fill: "currentColor", fillOpacity: 0.22 } as const;
export const tone = "var(--tone)";

export function Glyph({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("overflow-visible", className)}
    >
      {children}
    </svg>
  );
}

export type GlyphProps = { className?: string };

/** Oʻquv materiallari: an open book with a video play button on its page. */
function Materials({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <path d="M24 13c-4.2-3-9.2-4-15-3.5v24c5.8-.5 10.8.5 15 3.5" {...soft} />
      <path d="M24 13c4.2-3 9.2-4 15-3.5v24c-5.8-.5-10.8.5-15 3.5" {...soft} />
      <path d="M24 13v24" />
      <path d="M13.5 18h6M13.5 23h6M13.5 28h3.5" strokeWidth={2.2} />
      <path
        d="M28.5 18.2v10.6l8.2-5.3z"
        fill="currentColor"
        className={cn(move, "origin-center group-hover:scale-125")}
      />
    </Glyph>
  );
}

/** Misol va masalalar banki: a stack of cards with the four operations. */
function Bank({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <rect
        x="14"
        y="7"
        width="26"
        height="26"
        rx="5"
        opacity={0.5}
        className={cn(move, "origin-bottom-left group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:rotate-6")}
      />
      <rect x="8" y="14" width="26" height="26" rx="5" fill={tone} />
      <rect x="8" y="14" width="26" height="26" rx="5" {...soft} />
      <path d="M15 18.5v5M12.5 21h5M24.5 21h5" />
      <path d="M12.8 30.8l4.4 4.4M17.2 30.8l-4.4 4.4M24.5 33h5" />
      <circle cx="27" cy="30.2" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="27" cy="35.8" r="1.1" fill="currentColor" stroke="none" />
    </Glyph>
  );
}

/** Masalalar yechish va isbotlash: a right triangle, proved — a check badge. */
function Proofs({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <path d="M8 39V14l25 25z" {...soft} />
      <path d="M8 33h6v6" strokeWidth={2.2} />
      <path d="M8 21.5a7.5 7.5 0 0 0 5.3-2.2" strokeWidth={2} opacity={0.75} />
      <g className={cn(move, "origin-center group-hover:scale-115 group-hover:-rotate-12")}>
        <circle cx="35" cy="14" r="8.5" fill="currentColor" stroke="none" />
        <path d="M31.2 14.2l2.6 2.6 4.6-5.2" stroke={tone} strokeWidth={2.6} />
      </g>
    </Glyph>
  );
}

/** Diagnostika va baholash: a gauge whose needle swings up on hover. */
function Diagnostics({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <path d="M7 33a17 17 0 0 1 34 0z" {...soft} stroke="none" />
      <path d="M7 33a17 17 0 0 1 34 0" />
      <path d="M11.5 33h2.5M14.9 21.9l1.8 1.8M33.1 21.9l-1.8 1.8M36.5 33H34" strokeWidth={2.2} />
      <path
        d="M24 33V18.5"
        strokeWidth={2.8}
        style={{ transformOrigin: "24px 33px" }}
        className="-rotate-[55deg] transition-transform duration-700 ease-(--ease-spring) [transform-box:view-box] group-hover:rotate-[38deg] motion-reduce:transition-none"
      />
      <circle cx="24" cy="33" r="3.6" fill="currentColor" stroke="none" />
      <path d="M13 40h22" strokeWidth={2.2} opacity={0.6} />
    </Glyph>
  );
}

/** Virtual matematik laboratoriya: an interactive graph — axes, parabola, a point. */
function Lab({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <path d="M11 37Q25 -5 39 37z" {...soft} stroke="none" />
      <path d="M9 7v31h31" />
      <path d="M11 37Q25 -5 39 37" />
      <path d="M25 19.5V37" strokeWidth={1.8} strokeDasharray="2 3" opacity={0.75} />
      <circle
        cx="25"
        cy="16"
        r="3.6"
        fill="currentColor"
        stroke={tone}
        strokeWidth={1.6}
        className={cn(move, "origin-center group-hover:scale-135")}
      />
    </Glyph>
  );
}

/** Sunʼiy intellekt yordamchisi: a chat bubble with a spark. */
function Assistant({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <path
        d="M11 14h20a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H20l-7 5.5V34h-2a5 5 0 0 1-5-5V19a5 5 0 0 1 5-5z"
        {...soft}
      />
      <circle cx="15" cy="24" r="1.9" fill="currentColor" stroke="none" />
      <circle cx="21" cy="24" r="1.9" fill="currentColor" stroke="none" />
      <circle cx="27" cy="24" r="1.9" fill="currentColor" stroke="none" />
      <path
        d="M38.5 3.5c.7 3.9 2.6 5.8 6.5 6.5-3.9.7-5.8 2.6-6.5 6.5-.7-3.9-2.6-5.8-6.5-6.5 3.9-.7 5.8-2.6 6.5-6.5z"
        fill="currentColor"
        stroke={tone}
        strokeWidth={1.6}
        className={cn(move, "origin-center group-hover:scale-110 group-hover:rotate-90")}
      />
    </Glyph>
  );
}

/** Adaptiv taʼlim: a personal route from the start to the flag. */
function Adaptive({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <path d="M15.5 35.5c8.5 0 14.5-3 10.5-9s.5-9.5 7-9.5" strokeWidth={3} strokeDasharray="0.1 5" />
      <circle cx="11" cy="36" r="4.5" {...soft} />
      <path d="M37 25V6.5" />
      <path
        d="M37 7.5h8l-2.6 3.7 2.6 3.8h-8z"
        fill="currentColor"
        strokeWidth={2}
        style={{ transformOrigin: "37px 7.5px" }}
        className="transition-transform duration-500 ease-(--ease-spring) [transform-box:view-box] group-hover:-rotate-12 motion-reduce:transition-none"
      />
      <path d="M32 25h10" strokeWidth={2.2} opacity={0.6} />
    </Glyph>
  );
}

/** Topshiriqlar generatori: a template with blank slots and a turning gear. */
function Generator({ className }: GlyphProps) {
  const teeth = [0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
    const r = (a * Math.PI) / 180;
    const at = (d: number) => `${(33 + d * Math.cos(r)).toFixed(2)} ${(33 + d * Math.sin(r)).toFixed(2)}`;
    return `M${at(8.2)}L${at(10.6)}`;
  });
  return (
    <Glyph className={className}>
      <rect x="6" y="6" width="25" height="31" rx="4.5" {...soft} />
      <path d="M11.5 14h14M11.5 20h9" strokeWidth={2.2} strokeDasharray="3.2 2.6" />
      <rect x="11.5" y="25" width="8" height="5.5" rx="1.6" strokeWidth={2} strokeDasharray="2.6 2.2" />
      <g
        style={{ transformOrigin: "33px 33px" }}
        className="transition-transform duration-700 ease-(--ease-spring) [transform-box:view-box] group-hover:rotate-90 motion-reduce:transition-none"
      >
        <path d={teeth.join("")} strokeWidth={3.4} />
        <circle cx="33" cy="33" r="8.2" fill={tone} />
        <circle cx="33" cy="33" r="8.2" {...soft} />
        <circle cx="33" cy="33" r="2.8" />
      </g>
    </Glyph>
  );
}

/** Gamifikatsiya: a trophy whose star spins up on hover, with a bit of confetti. */
function Gamification({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <path d="M15 9h18v9.5a9 9 0 0 1-18 0z" {...soft} />
      <path d="M15 12.5h-3.5a1.5 1.5 0 0 0-1.5 1.5c0 4 2.6 7.2 6.2 7.6M33 12.5h3.5A1.5 1.5 0 0 1 38 14c0 4-2.6 7.2-6.2 7.6" />
      <path d="M24 27.5v5" />
      <path d="M18.5 39.5v-3.5a2.5 2.5 0 0 1 2.5-2.5h6a2.5 2.5 0 0 1 2.5 2.5v3.5" {...soft} />
      <path d="M15.5 39.5h17" />
      <polygon
        points="24,11.5 25.12,14.46 28.28,14.61 25.81,16.59 26.65,19.64 24,17.9 21.35,19.64 22.19,16.59 19.72,14.61 22.88,14.46"
        fill="currentColor"
        strokeWidth={1.2}
        className={cn(move, "origin-center group-hover:scale-130 group-hover:rotate-[72deg]")}
      />
      <g
        fill="currentColor"
        stroke="none"
        className="opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none"
      >
        <circle cx="7" cy="6" r="1.6" />
        <circle cx="42" cy="4.5" r="1.4" />
        <rect x="40" y="27" width="3" height="3" rx="0.8" transform="rotate(25 41.5 28.5)" />
      </g>
    </Glyph>
  );
}

/** Monitoring va tahlil: bars that grow under a rising trend line. */
function Monitoring({ className }: GlyphProps) {
  const bars = [
    { x: 11, y: 29, h: 10, delay: "0ms" },
    { x: 20, y: 24, h: 15, delay: "60ms" },
    { x: 29, y: 19, h: 20, delay: "120ms" },
  ];
  return (
    <Glyph className={className}>
      {bars.map((b) => (
        <rect
          key={b.x}
          x={b.x}
          y={b.y}
          width="6"
          height={b.h}
          rx="1.6"
          fill="currentColor"
          fillOpacity={0.32}
          stroke="none"
          style={{ transitionDelay: b.delay }}
          className={cn(move, "origin-bottom group-hover:scale-y-125")}
        />
      ))}
      <path d="M8 39.5h32" />
      <path d="M9 25l9-7 6.5 4.5L38 9.5" />
      <path d="M31 9.5h7v7" />
    </Glyph>
  );
}

export type ModuleKey =
  | "materials"
  | "bank"
  | "proofs"
  | "diagnostics"
  | "lab"
  | "assistant"
  | "adaptive"
  | "generator"
  | "gamification"
  | "monitoring";

export const moduleGlyphs: Record<ModuleKey, ComponentType<GlyphProps>> = {
  materials: Materials,
  bank: Bank,
  proofs: Proofs,
  diagnostics: Diagnostics,
  lab: Lab,
  assistant: Assistant,
  adaptive: Adaptive,
  generator: Generator,
  gamification: Gamification,
  monitoring: Monitoring,
};
