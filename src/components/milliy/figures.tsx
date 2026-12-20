import type { ReactNode } from "react";
import type { MilliyFigure } from "@/content/milliy/types";
import { cn } from "@/lib/cn";

/*
 * Drawings for the geometry questions. Plain SVG in the textbook style: dark
 * outlines, one brand-coloured element (the thing being asked about) and
 * italic point labels. Numbers on the drawing match the question text, which
 * keeps them the same in every language.
 */

function Frame({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-2xl bg-surface p-3 ring-1 ring-line", className)}>
      <svg viewBox="0 0 240 180" role="img" aria-label={label} className="mx-auto h-auto w-full max-w-[18rem]">
        <g fill="none" strokeLinejoin="round" strokeLinecap="round">
          {children}
        </g>
      </svg>
    </div>
  );
}

const ink = "stroke-ink";
const accent = "stroke-brand";
const T = ({ x, y, children, italic = true }: { x: number; y: number; children: ReactNode; italic?: boolean }) => (
  <text x={x} y={y} textAnchor="middle" className={cn("fill-ink text-[13px]", italic && "italic")} stroke="none">
    {children}
  </text>
);
const N = ({ x, y, children }: { x: number; y: number; children: ReactNode }) => (
  <text x={x} y={y} textAnchor="middle" className="fill-ink-3 text-[12px] font-medium" stroke="none">
    {children}
  </text>
);
const RightMark = ({ x, y, dx, dy }: { x: number; y: number; dx: number; dy: number }) => (
  <path d={`M${x + dx} ${y} L${x + dx} ${y + dy} L${x} ${y + dy}`} className={ink} strokeWidth={1.2} />
);

function RightTriangle() {
  return (
    <>
      <path d="M50 145 L50 35 L195 145 Z" className={ink} strokeWidth={2} />
      <path d="M50 35 L195 145" className={accent} strokeWidth={3} />
      <RightMark x={50} y={145} dx={12} dy={-12} />
      <N x={36} y={94}>6</N>
      <N x={122} y={163}>8</N>
      <T x={136} y={82}>c</T>
    </>
  );
}

/** Right triangle ABC (C = 90°), AC = 6, BC = 8, altitude CH to AB. */
function Altitude() {
  // C at the right angle, AB the hypotenuse along the bottom.
  const A = [30, 150], B = [210, 150];
  const H = [94.8, 150], C = [94.8, 63.6];
  return (
    <>
      <path d={`M${A} L${B} L${C} Z`} className={ink} strokeWidth={2} />
      <path d={`M${C} L${H}`} className={accent} strokeWidth={2.6} strokeDasharray="5 4" />
      <RightMark x={H[0]} y={H[1]} dx={9} dy={-9} />
      <T x={22} y={160}>A</T>
      <T x={218} y={160}>B</T>
      <T x={94.8} y={54}>C</T>
      <T x={94.8} y={168}>H</T>
      <N x={52} y={102}>6</N>
      <N x={160} y={100}>8</N>
    </>
  );
}

function CircleChord() {
  return (
    <>
      <circle cx={120} cy={90} r={70} className={ink} strokeWidth={2} />
      <path d="M64 132 L176 132" className={accent} strokeWidth={3} />
      <path d="M120 90 L120 132" className={ink} strokeWidth={1.5} strokeDasharray="4 4" />
      <path d="M120 90 L176 132" className={ink} strokeWidth={1.5} />
      <RightMark x={120} y={132} dx={8} dy={-8} />
      <circle cx={120} cy={90} r={2.5} className="fill-ink" stroke="none" />
      <T x={112} y={86}>O</T>
      <N x={110} y={116}>3</N>
      <N x={156} y={104}>5</N>
    </>
  );
}

function InscribedAngle() {
  // Circle centre (120, 92), r 70. A and B on the lower arc, C on top.
  return (
    <>
      <circle cx={120} cy={92} r={70} className={ink} strokeWidth={2} />
      <path d="M54.2 115.9 A70 70 0 0 0 185.8 115.9" className={accent} strokeWidth={4} />
      <path d="M54.2 115.9 L120 22 L185.8 115.9" className={ink} strokeWidth={1.8} />
      <path d="M111 34.8 A15 15 0 0 0 129 34.8" className={ink} strokeWidth={1.4} />
      <T x={46} y={122}>A</T>
      <T x={195} y={122}>B</T>
      <T x={120} y={15}>C</T>
      <N x={120} y={178}>140°</N>
    </>
  );
}

function Cylinder() {
  return (
    <>
      <ellipse cx={120} cy={40} rx={60} ry={16} className={ink} strokeWidth={2} />
      <path d="M60 40 L60 140 M180 40 L180 140" className={ink} strokeWidth={2} />
      <path d="M60 140 A60 16 0 0 0 180 140" className={ink} strokeWidth={2} />
      <path d="M60 140 A60 16 0 0 1 180 140" className={ink} strokeWidth={1.2} strokeDasharray="4 4" />
      <path d="M120 40 L180 40" className={accent} strokeWidth={2.6} />
      <path d="M196 40 L196 140" className={ink} strokeWidth={1.2} />
      <N x={150} y={34}>3</N>
      <N x={208} y={94}>4</N>
    </>
  );
}

function Cone() {
  return (
    <>
      <path d="M60 140 L120 25 L180 140" className={ink} strokeWidth={2} />
      <path d="M60 140 A60 16 0 0 0 180 140" className={ink} strokeWidth={2} />
      <path d="M60 140 A60 16 0 0 1 180 140" className={ink} strokeWidth={1.2} strokeDasharray="4 4" />
      <path d="M120 25 L120 140" className={accent} strokeWidth={2} strokeDasharray="5 4" />
      <path d="M120 140 L180 140" className={ink} strokeWidth={1.5} />
      <RightMark x={120} y={140} dx={8} dy={-8} />
      <N x={150} y={156}>3</N>
      <N x={162} y={80}>5</N>
      <T x={110} y={90}>h</T>
    </>
  );
}

function Trapezoid() {
  return (
    <>
      <path d="M40 140 L80 50 L150 50 L200 140 Z" className={ink} strokeWidth={2} />
      <path d="M80 50 L80 140" className={accent} strokeWidth={2} strokeDasharray="5 4" />
      <RightMark x={80} y={140} dx={8} dy={-8} />
      <N x={115} y={42}>7</N>
      <N x={120} y={158}>13</N>
      <N x={70} y={100}>6</N>
    </>
  );
}

const DRAW: Record<MilliyFigure, () => ReactNode> = {
  "right-triangle": RightTriangle,
  altitude: Altitude,
  "circle-chord": CircleChord,
  "inscribed-angle": InscribedAngle,
  cylinder: Cylinder,
  cone: Cone,
  trapezoid: Trapezoid,
};

export function MilliyFigureView({ figure, className, label }: { figure: MilliyFigure; className?: string; label?: string }) {
  const Draw = DRAW[figure];
  return (
    <Frame label={label ?? figure} className={className}>
      <Draw />
    </Frame>
  );
}
