"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { HandGrabbingIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

const TAU = Math.PI * 2;

// Geometry (SVG user units).
const W = 640;
const H = 324;
const CX = 150;
const CY = 162;
const R = 100;
const X0 = 290; // sine graph: θ = 0
const LEN = 320; // sine graph: θ = 2π
const SPEED = 0.45; // rad/s — one turn every ~14 s
const RESUME_MS = 3500; // after the user lets go

const sx = (t: number) => X0 + (t / TAU) * LEN;
const sy = (t: number) => CY - R * Math.sin(t);

/** Sine curve from 0 to `to` as an SVG path. */
function sinePath(to: number) {
  const steps = Math.max(2, Math.ceil((to / TAU) * 120));
  let d = `M${X0},${CY}`;
  for (let i = 1; i <= steps; i++) {
    const t = (to * i) / steps;
    d += `L${sx(t).toFixed(1)},${sy(t).toFixed(1)}`;
  }
  return d;
}

const FULL_WAVE = sinePath(TAU);

/**
 * Hero figure: a point travels around the unit circle and its height draws
 * the sine wave. The point can be dragged, or moved with the arrow keys when
 * focused (role="slider"). The animation pauses off-screen, while dragging,
 * and entirely under prefers-reduced-motion.
 */
export function UnitCircle({
  decimal,
  labels,
}: {
  /** Decimal separator of the page's language ("," for uz/ru, "." for en). */
  decimal: string;
  labels: { caption: string; hint: string; label: string; description: string };
}) {
  const [theta, setTheta] = useState(Math.PI / 3);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const draggingRef = useRef(false);
  const resumeAt = useRef(0);

  useEffect(() => {
    const svg = svgRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!svg || reduce.matches) return;

    let raf = 0;
    let last = performance.now();
    let visible = true;
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(svg);

    const tick = (now: number) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      if (visible && !document.hidden && !draggingRef.current && now > resumeAt.current) {
        setTheta((t) => (t + dt * SPEED) % TAU);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  const pause = () => (resumeAt.current = performance.now() + RESUME_MS);

  const angleFromPointer = (e: React.PointerEvent) => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    const t = Math.atan2(CY - p.y, p.x - CX);
    setTheta((t + TAU) % TAU);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    draggingRef.current = true;
    setDragging(true);
    angleFromPointer(e);
  };
  const onPointerMove = (e: React.PointerEvent) => draggingRef.current && angleFromPointer(e);
  const onPointerUp = () => {
    draggingRef.current = false;
    setDragging(false);
    pause();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = (e.shiftKey ? 15 : 5) * (Math.PI / 180);
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = theta + step;
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = theta - step;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TAU - 0.0001;
    if (next === null) return;
    e.preventDefault();
    pause();
    setTheta((next + TAU) % TAU);
  };

  const px = CX + R * Math.cos(theta);
  const py = CY - R * Math.sin(theta);
  const qx = sx(theta);
  const deg = Math.round((theta * 180) / Math.PI) % 360;
  const sin = Math.sin(theta);
  const trace = useMemo(() => sinePath(theta), [theta]);
  // Formatted by hand: Intl locale data differs between Node and browsers,
  // which would break hydration. Proper minus sign, no "-0,00".
  const fmt = {
    format: (n: number) => {
      const v = Math.abs(n) < 0.005 ? 0 : n;
      return (v < 0 ? "−" : "") + Math.abs(v).toFixed(2).replace(".", decimal);
    },
  };

  // Angle arc at the centre.
  const ar = 26;
  const arc = `M${CX + ar},${CY} A${ar},${ar} 0 ${theta > Math.PI ? 1 : 0} 0 ${CX + ar * Math.cos(theta)},${CY - ar * Math.sin(theta)}`;
  const mid = theta / 2;

  const ticks = [
    { t: Math.PI / 2, label: "π/2" },
    { t: Math.PI, label: "π" },
    { t: (3 * Math.PI) / 2, label: "3π/2" },
    { t: TAU, label: "2π" },
  ];

  return (
    <figure className="overflow-hidden rounded-[1.25rem] bg-surface shadow-card ring-1 ring-line">
      <figcaption className="flex items-center justify-between gap-4 border-b border-line px-4 py-3 sm:px-5">
        <span className="text-sm font-semibold tracking-tight text-ink">{labels.caption}</span>
        <span className="font-math text-[15px] text-ink-2 tabular-nums" aria-live="off">
          <i>θ</i> = {deg}°
        </span>
      </figcaption>

      <div className="bg-plot relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full select-none"
          role="img"
          aria-label={labels.description}
        >
          {/* Axes */}
          <g className="stroke-ink/25" strokeWidth="1">
            <line x1={CX - R - 26} y1={CY} x2={W - 14} y2={CY} />
            <line x1={CX} y1={CY - R - 26} x2={CX} y2={CY + R + 26} />
            <line x1={X0} y1={CY - R - 26} x2={X0} y2={CY + R + 26} />
          </g>
          {/* Level lines y = ±1 */}
          <g className="stroke-ink/15" strokeWidth="1" strokeDasharray="2 5">
            <line x1={X0} y1={CY - R} x2={X0 + LEN} y2={CY - R} />
            <line x1={X0} y1={CY + R} x2={X0 + LEN} y2={CY + R} />
          </g>

          {/* Ticks */}
          <g className="fill-ink-3 font-math [paint-order:stroke] stroke-surface" strokeWidth="4" strokeLinejoin="round" fontSize="17" textAnchor="middle">
            {ticks.map(({ t, label }) => (
              <g key={label}>
                <line x1={sx(t)} y1={CY - 4} x2={sx(t)} y2={CY + 4} className="stroke-ink/35" strokeWidth="1" />
                <text x={sx(t)} y={CY + 22} fontStyle="italic">
                  {label}
                </text>
              </g>
            ))}
            <text x={X0 - 12} y={CY - R + 5} textAnchor="end">1</text>
            <text x={X0 - 12} y={CY + R + 5} textAnchor="end">−1</text>
          </g>

          {/* Circle */}
          <circle cx={CX} cy={CY} r={R} fill="none" className="stroke-ink/40" strokeWidth="1.5" />

          {/* Sine: whole wave faint, travelled part bold */}
          <path d={FULL_WAVE} fill="none" className="stroke-brand/25" strokeWidth="2" strokeDasharray="1 6" strokeLinecap="round" />
          <path d={trace} fill="none" className="stroke-brand" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" />

          {/* Projection P → Q */}
          <line x1={px} y1={py} x2={qx} y2={py} className="stroke-ink/35" strokeWidth="1" strokeDasharray="4 4" />

          {/* sin θ as a height — on the circle and on the graph */}
          <line x1={px} y1={CY} x2={px} y2={py} className="stroke-gold-deep" strokeWidth="3.5" strokeLinecap="round" />
          <line x1={qx} y1={CY} x2={qx} y2={py} className="stroke-gold-deep" strokeWidth="3.5" strokeLinecap="round" />

          {/* Radius + angle */}
          <line x1={CX} y1={CY} x2={px} y2={py} className="stroke-ink" strokeWidth="1.75" />
          <path d={arc} fill="none" className="stroke-brand" strokeWidth="1.5" />
          <text
            x={CX + 42 * Math.cos(mid)}
            y={CY - 42 * Math.sin(mid) + 5}
            className="fill-brand font-math"
            fontSize="19"
            fontStyle="italic"
            textAnchor="middle"
          >
            θ
          </text>

          {/* Label on the graph */}
          <text
            x={qx > W - 80 ? qx - 10 : qx + 10}
            y={(CY + py) / 2 + 5}
            textAnchor={qx > W - 80 ? "end" : "start"}
            className="fill-gold-ink font-math [paint-order:stroke] stroke-surface"
            strokeWidth="4"
            strokeLinejoin="round"
            fontSize="17"
          >
            <tspan>sin </tspan>
            <tspan fontStyle="italic">θ</tspan>
          </text>

          <circle cx={qx} cy={py} r="5" className="fill-brand" />
          <circle cx={CX} cy={CY} r="2.5" className="fill-ink" />

          {/* Draggable point */}
          <g
            role="slider"
            tabIndex={0}
            aria-label={labels.label}
            aria-valuemin={0}
            aria-valuemax={359}
            aria-valuenow={deg}
            aria-valuetext={`${deg}°, sin θ = ${fmt.format(sin)}`}
            onKeyDown={onKeyDown}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className="cursor-grab outline-none active:cursor-grabbing"
          >
            {/* Generous hit area along the circle */}
            <circle
              cx={CX}
              cy={CY}
              r={R + 22}
              fill="none"
              stroke="transparent"
              strokeWidth="44"
              style={{ touchAction: "none" }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              pointerEvents="stroke"
            />
            <circle cx={px} cy={py} r="22" fill="transparent" style={{ touchAction: "none" }} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} />
            {focused && <circle cx={px} cy={py} r="14" fill="none" className="stroke-brand" strokeWidth="2" />}
            <circle
              cx={px}
              cy={py}
              r={dragging ? 9 : 7.5}
              className="fill-surface stroke-brand transition-[r] duration-150"
              strokeWidth="3"
              pointerEvents="none"
            />
          </g>
        </svg>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-line px-4 py-3 text-[13px] sm:px-5">
        <span className="flex items-center gap-2 text-ink-3">
          <HandGrabbingIcon size={16} className="shrink-0" />
          {labels.hint}
        </span>
        <span className="font-math text-[15px] whitespace-nowrap text-ink tabular-nums">
          sin <i>θ</i> = <span className={cn("inline-block min-w-[3.2ch] text-right font-semibold text-gold-ink")}>{fmt.format(sin)}</span>
        </span>
      </div>
    </figure>
  );
}
