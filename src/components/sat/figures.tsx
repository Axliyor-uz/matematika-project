import type { ReactNode } from "react";
import type { SatFigure } from "@/content/sat/types";
import { cn } from "@/lib/cn";

/*
 * Drawings for the questions that need one. Plain SVG in the textbook style:
 * a light grid, dark axes, one brand-coloured curve. They size to their box.
 */

const U = 28; // pixels per unit

function Plot({
  x: [x0, x1],
  y: [y0, y1],
  children,
  label,
}: {
  x: [number, number];
  y: [number, number];
  children: (p: (x: number, y: number) => [number, number]) => ReactNode;
  label: string;
}) {
  const pad = 22;
  const w = (x1 - x0) * U + pad * 2;
  const h = (y1 - y0) * U + pad * 2;
  const p = (x: number, y: number): [number, number] => [pad + (x - x0) * U, pad + (y1 - y) * U];
  const xs = Array.from({ length: x1 - x0 + 1 }, (_, i) => x0 + i);
  const ys = Array.from({ length: y1 - y0 + 1 }, (_, i) => y0 + i);
  const [ox, oy] = p(0, 0);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} className="h-auto w-full max-w-[22rem]">
      <g stroke="currentColor" className="text-line-strong" strokeWidth={1}>
        {xs.map((x) => (
          <line key={`x${x}`} x1={p(x, 0)[0]} x2={p(x, 0)[0]} y1={pad} y2={h - pad} opacity={0.55} />
        ))}
        {ys.map((y) => (
          <line key={`y${y}`} y1={p(0, y)[1]} y2={p(0, y)[1]} x1={pad} x2={w - pad} opacity={0.55} />
        ))}
      </g>
      <g stroke="currentColor" className="text-ink" strokeWidth={1.6} fill="currentColor">
        <line x1={pad - 8} x2={w - pad + 8} y1={oy} y2={oy} />
        <line y1={pad - 8} y2={h - pad + 8} x1={ox} x2={ox} />
        <path d={`M${w - pad + 12} ${oy} l-7 -4 v8 z`} stroke="none" />
        <path d={`M${ox} ${pad - 12} l-4 7 h8 z`} stroke="none" />
      </g>
      <g className="fill-ink-3 text-[10px] font-medium" textAnchor="middle">
        {xs.filter((x) => x !== 0).map((x) => (
          <text key={x} x={p(x, 0)[0]} y={oy + 14}>{x}</text>
        ))}
        {ys.filter((y) => y !== 0).map((y) => (
          <text key={y} x={ox - 9} y={p(0, y)[1] + 3.5}>{y}</text>
        ))}
        <text x={w - pad + 10} y={oy - 8} className="fill-ink text-[12px] italic">x</text>
        <text x={ox + 10} y={pad - 6} className="fill-ink text-[12px] italic">y</text>
      </g>
      {children(p)}
    </svg>
  );
}

function Dot({ at: [x, y] }: { at: [number, number] }) {
  return <circle cx={x} cy={y} r={4} className="fill-brand stroke-surface" strokeWidth={2} />;
}

function LineFigure() {
  return (
    <Plot x={[-2, 4]} y={[-2, 8]} label="Line through (0, 1) and (2, 5)">
      {(p) => (
        <>
          <line x1={p(-1.5, -2)[0]} y1={p(-1.5, -2)[1]} x2={p(3.5, 8)[0]} y2={p(3.5, 8)[1]} className="stroke-brand" strokeWidth={2.6} strokeLinecap="round" />
          <Dot at={p(0, 1)} />
          <Dot at={p(2, 5)} />
        </>
      )}
    </Plot>
  );
}

function ParabolaFigure() {
  const pts: string[] = [];
  for (let x = -0.6; x <= 4.6; x += 0.1) pts.push(`${x},${(x - 2) ** 2 - 3}`);
  return (
    <Plot x={[-1, 5]} y={[-4, 4]} label="Parabola with vertex (2, -3) through (0, 1) and (4, 1)">
      {(p) => (
        <>
          <polyline
            points={pts.map((s) => p(...(s.split(",").map(Number) as [number, number])).join(",")).join(" ")}
            fill="none"
            className="stroke-brand"
            strokeWidth={2.6}
            strokeLinejoin="round"
          />
          <Dot at={p(2, -3)} />
          <Dot at={p(0, 1)} />
          <Dot at={p(4, 1)} />
        </>
      )}
    </Plot>
  );
}

function BarsFigure() {
  const data = [["Mon", 5], ["Tue", 8], ["Wed", 4], ["Thu", 6], ["Fri", 7]] as const;
  const w = 320, h = 220, left = 40, bottom = 34, top = 14, max = 10;
  const y = (v: number) => h - bottom - (v / max) * (h - bottom - top);
  const slot = (w - left - 10) / data.length;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Books borrowed: Mon 5, Tue 8, Wed 4, Thu 6, Fri 7" className="h-auto w-full max-w-[24rem]">
      {[0, 2, 4, 6, 8, 10].map((v) => (
        <g key={v}>
          <line x1={left} x2={w - 10} y1={y(v)} y2={y(v)} className="stroke-line-strong" strokeWidth={v === 0 ? 1.6 : 1} opacity={v === 0 ? 1 : 0.6} />
          <text x={left - 8} y={y(v) + 3.5} textAnchor="end" className="fill-ink-3 text-[10px] font-medium">{v}</text>
        </g>
      ))}
      {data.map(([day, v], i) => (
        <g key={day}>
          <rect x={left + i * slot + slot * 0.2} y={y(v)} width={slot * 0.6} height={y(0) - y(v)} rx={4} className="fill-brand" opacity={0.85} />
          <text x={left + i * slot + slot / 2} y={h - bottom + 16} textAnchor="middle" className="fill-ink-2 text-[11px] font-semibold">{day}</text>
        </g>
      ))}
      <text x={12} y={(h - bottom) / 2} transform={`rotate(-90 12 ${(h - bottom) / 2})`} textAnchor="middle" className="fill-ink-3 text-[10px] font-semibold">Books borrowed</text>
    </svg>
  );
}

function TriangleFigure() {
  // Legs 8 (horizontal) and 6 (vertical), drawn to scale.
  const s = 24, ox = 40, oy = 190;
  const A: [number, number] = [ox, oy - 6 * s];
  const B: [number, number] = [ox, oy];
  const C: [number, number] = [ox + 8 * s, oy];
  return (
    <svg viewBox="0 0 280 220" role="img" aria-label="Right triangle with legs 6 and 8" className="h-auto w-full max-w-[20rem]">
      <path d={`M${A} L${B} L${C} Z`} className="fill-brand-tint stroke-ink" strokeWidth={2} strokeLinejoin="round" />
      <path d={`M${ox} ${oy - 16} h16 v16`} fill="none" className="stroke-ink" strokeWidth={1.5} />
      <g className="fill-ink text-[14px] font-semibold" textAnchor="middle">
        <text x={ox - 14} y={oy - 3 * s + 5}>6</text>
        <text x={ox + 4 * s} y={oy + 22}>8</text>
        <text x={ox + 4 * s + 16} y={oy - 3 * s - 8} className="fill-brand italic">c</text>
      </g>
    </svg>
  );
}

const figures: Record<SatFigure, () => ReactNode> = {
  line: LineFigure,
  parabola: ParabolaFigure,
  bars: BarsFigure,
  triangle: TriangleFigure,
};

export function SatFigureView({ figure, className }: { figure: SatFigure; className?: string }) {
  const Figure = figures[figure];
  return (
    <div className={cn("grid place-items-center rounded-2xl bg-surface p-4 ring-1 ring-line", className)}>
      <Figure />
    </div>
  );
}
