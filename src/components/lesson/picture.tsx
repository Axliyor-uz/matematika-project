"use client";

import { useId } from "react";
import { Icon } from "@iconify/react";
import type { IconifyIcon } from "@iconify/types";
// Microsoft Fluent Emoji (color), MIT — bundled per icon, no network requests.
import apple from "@iconify-icons/fluent-emoji/red-apple";
import ball from "@iconify-icons/fluent-emoji/basketball";
import balloon from "@iconify-icons/fluent-emoji/balloon";
import box from "@iconify-icons/fluent-emoji/package";
import boy from "@iconify-icons/fluent-emoji/boy";
import brick from "@iconify-icons/fluent-emoji/brick";
import can from "@iconify-icons/fluent-emoji/canned-food";
import carrot from "@iconify-icons/fluent-emoji/carrot";
import cheese from "@iconify-icons/fluent-emoji/cheese-wedge";
import cherries from "@iconify-icons/fluent-emoji/cherries";
import coin from "@iconify-icons/fluent-emoji/coin";
import cookie from "@iconify-icons/fluent-emoji/cookie";
import cucumber from "@iconify-icons/fluent-emoji/cucumber";
import die from "@iconify-icons/fluent-emoji/game-die";
import doll from "@iconify-icons/fluent-emoji/nesting-dolls";
import egg from "@iconify-icons/fluent-emoji/egg";
import eggplant from "@iconify-icons/fluent-emoji/eggplant";
import fish from "@iconify-icons/fluent-emoji/fish";
import gift from "@iconify-icons/fluent-emoji/wrapped-gift";
import girl from "@iconify-icons/fluent-emoji/girl";
import iceCream from "@iconify-icons/fluent-emoji/soft-ice-cream";
import lemon from "@iconify-icons/fluent-emoji/lemon";
import melon from "@iconify-icons/fluent-emoji/melon";
import mushroom from "@iconify-icons/fluent-emoji/mushroom";
import notebook from "@iconify-icons/fluent-emoji/notebook";
import pear from "@iconify-icons/fluent-emoji/pear";
import pencil from "@iconify-icons/fluent-emoji/pencil";
import pie from "@iconify-icons/fluent-emoji/pie";
import pizza from "@iconify-icons/fluent-emoji/pizza";
import potato from "@iconify-icons/fluent-emoji/potato";
import seedling from "@iconify-icons/fluent-emoji/seedling";
import sun from "@iconify-icons/fluent-emoji/sun";
import tangerine from "@iconify-icons/fluent-emoji/tangerine";
import tent from "@iconify-icons/fluent-emoji/tent";
import tulip from "@iconify-icons/fluent-emoji/tulip";
import waffle from "@iconify-icons/fluent-emoji/waffle";
import warning from "@iconify-icons/fluent-emoji/warning";
import watermelon from "@iconify-icons/fluent-emoji/watermelon";
import windowIcon from "@iconify-icons/fluent-emoji/window";
import type { Color, Pic, Shape, Thing } from "@/games/grade-1/pic";
import { cn } from "@/lib/cn";

const icons: Record<Thing, IconifyIcon> = {
  potato, carrot, cucumber, eggplant, apple, pear, tangerine, cherries, lemon, melon, watermelon,
  seedling, pie, doll, ball, die, gift, brick, box, can, iceCream, tent,
  pizza, cheese, warning, cookie, coin, sun, window: windowIcon, notebook, waffle,
  girl, boy, balloon, pencil, egg, mushroom, tulip, fish,
};

/** Fill, shadow side and light side of each colour; "none" is a shape still to be painted. */
export const palette: Record<Color | "none", { base: string; dark: string; light: string }> = {
  none: { base: "#ffffff", dark: "#9aa5b4", light: "#ffffff" },
  red: { base: "#e5484d", dark: "#b8323a", light: "#f4999c" },
  blue: { base: "#3a8dde", dark: "#2366ad", light: "#9cc8f0" },
  green: { base: "#43b04a", dark: "#2e8a35", light: "#a3dba6" },
  yellow: { base: "#f5c518", dark: "#c99c00", light: "#fbe38a" },
  orange: { base: "#f2711c", dark: "#c4560b", light: "#f8b88d" },
  purple: { base: "#9d86da", dark: "#6f58b4", light: "#d0c4ef" },
};

/** Draws a picture so that it fills its box (size it with `className`). */
export function Picture({ pic, className }: { pic: Pic; className?: string }) {
  const box = cn("block shrink-0", className);
  switch (pic.kind) {
    case "thing":
      return (
        <span aria-hidden="true" className={cn("grid place-items-center", box)}>
          <Icon icon={icons[pic.thing]} style={{ width: `${(pic.scale ?? 1) * 100}%`, height: `${(pic.scale ?? 1) * 100}%` }} />
        </span>
      );
    case "shape":
      return <ShapeArt shape={pic.shape} color={pic.color} scale={pic.scale ?? 1} className={box} />;
    case "tower": {
      const c = palette[pic.color];
      const w = 14 + pic.width * 32;
      const h = 22 + pic.height * 66;
      const x = 30 - w / 2;
      const y = 98 - h;
      return (
        <svg viewBox="0 0 60 100" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className={box}>
          <path d={`M${x - 2} ${y + 6} a${w / 2 + 2} ${w / 2 + 2} 0 0 1 ${w + 4} 0 z`} fill={c.dark} />
          <rect x={x - 2} y={y + 5} width={w + 4} height="5" rx="1.5" fill={c.dark} />
          <rect x={x} y={y + 10} width={w} height={h - 10} fill={c.base} />
          {Array.from({ length: Math.floor((h - 16) / 12) }, (_, i) => (
            <rect key={i} x={x} y={y + 18 + i * 12} width={w} height="2.5" fill={c.light} />
          ))}
        </svg>
      );
    }
    case "ribbon": {
      const c = palette[pic.color];
      // Stretched to its box, so ribbons in boxes of equal width compare by length.
      const th = 6 + pic.width * 26;
      return (
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" className={box}>
          <rect x="2" y={20 - th / 2} width={6 + pic.length * 92} height={th} rx="3" fill={c.base} stroke={c.dark} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    }
    case "tree": {
      const h = 30 + pic.height * 68;
      const trunk = h * 0.3;
      return (
        <svg viewBox="0 0 60 100" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className={box}>
          <rect x="26" y={99 - trunk} width="8" height={trunk} rx="2" fill="#9a6232" />
          <ellipse cx="30" cy={99 - trunk - (h - trunk) / 2 + 4} rx="22" ry={(h - trunk) / 2 + 4} fill="#43b04a" stroke="#2e8a35" strokeWidth="2" />
        </svg>
      );
    }
    case "arrow": {
      const turn = { right: 0, down: 90, left: 180, up: -90 }[pic.dir];
      return (
        <svg viewBox="0 0 100 100" aria-hidden="true" className={box}>
          <g transform={`rotate(${turn} 50 50)`}>
            <path d="M12 50H64" stroke="#f2711c" strokeWidth="14" strokeLinecap="round" />
            <path d="M58 26L90 50L58 74Z" fill="#f2711c" stroke="#f2711c" strokeWidth="6" strokeLinejoin="round" />
          </g>
        </svg>
      );
    }
    case "dots":
      return (
        <svg viewBox="0 0 100 100" aria-hidden="true" className={box}>
          {dotSpots[pic.n - 1].map((k) => (
            <circle key={k} cx={22 + (k % 3) * 28} cy={22 + Math.floor(k / 3) * 28} r="11" fill="#3a8dde" />
          ))}
        </svg>
      );
    case "digit":
      return (
        <svg viewBox="0 0 100 100" aria-hidden="true" className={box}>
          <text x="50" y="78" textAnchor="middle" className="fill-ink font-book text-[76px] font-black">
            {pic.n}
          </text>
        </svg>
      );
    case "car": {
      const c = palette[pic.color];
      return (
        <svg viewBox="0 0 100 72" aria-hidden="true" className={box}>
          <rect x="4" y="6" width="92" height="48" rx="7" fill={c.base} stroke={c.dark} strokeWidth="3" />
          <rect x="16" y="16" width="28" height="20" rx="3" fill="#fff" />
          <rect x="56" y="16" width="28" height="20" rx="3" fill="#fff" />
          <circle cx="26" cy="60" r="9" fill="#45556a" />
          <circle cx="74" cy="60" r="9" fill="#45556a" />
        </svg>
      );
    }
  }
}

/** Where the dots of 1–9 go on a 3 × 3 grid (0 = top left), like on a die. */
const dotSpots = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8], [0, 2, 3, 4, 5, 6, 8], [0, 1, 2, 3, 5, 6, 7, 8], [0, 1, 2, 3, 4, 5, 6, 7, 8]];

/** Flat shapes are drawn flat; solids get a light side and a shadow side. */
export function ShapeArt({ shape, color, scale = 1, className }: { shape: Shape; color: Color | "none"; scale?: number; className?: string }) {
  const id = useId().replace(/[^\w-]/g, "");
  const c = palette[color];
  const line = { stroke: c.dark, strokeWidth: 3, strokeLinejoin: "round" as const };
  const solid = { stroke: c.dark, strokeWidth: 2, strokeLinejoin: "round" as const };
  const art = (() => {
    switch (shape) {
      case "circle":
        return <circle cx="50" cy="50" r="42" fill={c.base} {...line} />;
      case "oval":
        return <ellipse cx="50" cy="50" rx="45" ry="28" fill={c.base} {...line} />;
      case "square":
        return <rect x="10" y="10" width="80" height="80" rx="3" fill={c.base} {...line} />;
      case "rectangle":
        return <rect x="3" y="24" width="94" height="52" rx="3" fill={c.base} {...line} />;
      case "triangle":
        return <path d="M50 8L94 88H6Z" fill={c.base} {...line} />;
      case "rhombus":
        return <path d="M50 4L88 50L50 96L12 50Z" fill={c.base} {...line} />;
      case "sphere":
        return <circle cx="50" cy="50" r="42" fill={`url(#${id}r)`} {...solid} />;
      case "cube":
        return (
          <>
            <rect x="10" y="32" width="56" height="56" fill={c.base} {...solid} />
            <path d="M10 32L32 12H88L66 32Z" fill={c.light} {...solid} />
            <path d="M66 32L88 12V68L66 88Z" fill={c.dark} {...solid} />
          </>
        );
      case "cuboid":
        return (
          <>
            <rect x="4" y="42" width="72" height="44" fill={c.base} {...solid} />
            <path d="M4 42L24 24H96L76 42Z" fill={c.light} {...solid} />
            <path d="M76 42L96 24V68L76 86Z" fill={c.dark} {...solid} />
          </>
        );
      case "cylinder":
        return (
          <>
            <path d="M22 18V82A28 9 0 0 0 78 82V18Z" fill={`url(#${id}l)`} {...solid} />
            <ellipse cx="50" cy="18" rx="28" ry="9" fill={c.light} {...solid} />
          </>
        );
      case "cone":
        return <path d="M50 8L86 82A36 10 0 0 1 14 82Z" fill={`url(#${id}l)`} {...solid} />;
      case "pyramid":
        return (
          <>
            <path d="M50 8L8 78L56 92Z" fill={c.base} {...solid} />
            <path d="M50 8L56 92L92 72Z" fill={c.dark} {...solid} />
          </>
        );
    }
  })();
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id={`${id}r`} cx="0.35" cy="0.32" r="0.75">
          <stop offset="0" stopColor={c.light} />
          <stop offset="0.55" stopColor={c.base} />
          <stop offset="1" stopColor={c.dark} />
        </radialGradient>
        <linearGradient id={`${id}l`} x1="0" x2="1">
          <stop offset="0" stopColor={c.light} />
          <stop offset="0.45" stopColor={c.base} />
          <stop offset="1" stopColor={c.dark} />
        </linearGradient>
      </defs>
      <g transform={`translate(50 50) scale(${scale}) translate(-50 -50)`}>{art}</g>
    </svg>
  );
}
