"use client";

import { useMemo } from "react";
import type { Section } from "../geometry/section";
import { roundAngle } from "../geometry/section";
import { useT } from "../i18n/context";
import { polygonName } from "./sectionText";

const num = (v: number) => String(Math.round(v * 100) / 100);

/**
 * The cross-section drawn flat: the polygon in the plane's own 2D coordinates with
 * its interior angles, side lengths, area and name. `edge` converts the unit cube to the student's a.
 */
export function SectionPanel({ section, edge }: { section: Section; edge: number }) {
  const t = useT();
  const geometry = useMemo(() => {
    if (section.status !== "polygon") return null;
    const { flat } = section.polygon;
    const xs = flat.map((p) => p[0]), ys = flat.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const size = Math.max(x1 - x0, y1 - y0) || 1;
    const S = 120 / size; // fit into 120 px
    const ox = 35 + (120 - (x1 - x0) * S) / 2, oy = 35 + (120 - (y1 - y0) * S) / 2;
    // SVG's y axis points down: flip so the polygon is not mirrored.
    const pts = flat.map(([x, y]): [number, number] => [ox + (x - x0) * S, oy + (y1 - y) * S]);
    const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    return { pts, cx, cy };
  }, [section]);

  if (section.status !== "polygon" || !geometry) {
    const text = section.status === "none" ? t.section.none : section.status === "point" ? t.section.point : t.section.segment;
    return <p className="p-3 text-sm opacity-80">{text}</p>;
  }
  const { polygon } = section;
  const { pts, cx, cy } = geometry;
  return (
    <div className="flex flex-col gap-2 p-3 text-sm" aria-live="polite">
      <h3 className="text-base font-extrabold">{t.section.title}</h3>
      <svg viewBox="0 0 190 190" overflow="visible" className="w-full max-w-[220px] self-center" role="img" aria-label={polygonName(t, polygon.type)}>
        <polygon points={pts.map((p) => p.join(",")).join(" ")} fill="rgba(255,122,89,0.35)" stroke="#ff7a59" strokeWidth={2.5} strokeLinejoin="round" />
        {pts.map(([x, y], i) => {
          // push the angle label away from the centre
          const dx = x - cx, dy = y - cy, len = Math.hypot(dx, dy) || 1;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={3.5} fill="#ff7a59" />
              <text x={x + (dx / len) * 15} y={y + (dy / len) * 15 + 4} textAnchor="middle" fontSize="11" fontWeight={700} fill="currentColor">
                {roundAngle(polygon.angles[i])}°
              </text>
            </g>
          );
        })}
        {pts.map(([x, y], i) => {
          const [nx, ny] = pts[(i + 1) % pts.length];
          const mx = (x + nx) / 2, my = (y + ny) / 2, dx = mx - cx, dy = my - cy, len = Math.hypot(dx, dy) || 1;
          return (
            <text key={`s${i}`} x={mx - (dx / len) * 9} y={my - (dy / len) * 9 + 3} textAnchor="middle" fontSize="9" opacity={0.75} fill="currentColor">
              {num(polygon.sides[i] * edge)}
            </text>
          );
        })}
      </svg>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        <dt className="opacity-70">{t.section.shape}</dt>
        <dd className="font-bold">{polygonName(t, polygon.type)}</dd>
        <dt className="opacity-70">{t.section.angles}</dt>
        <dd>{polygon.angles.map((a) => `${roundAngle(a)}°`).join(", ")}</dd>
        <dt className="opacity-70">{t.section.sides}</dt>
        <dd>{polygon.sides.map((s) => num(s * edge)).join(", ")}</dd>
        <dt className="opacity-70">{t.section.area}</dt>
        <dd className="font-bold">{num(polygon.area * edge * edge)}</dd>
      </dl>
    </div>
  );
}
