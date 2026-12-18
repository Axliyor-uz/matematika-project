"use client";

import { useEffect, useId, useRef, useState } from "react";

/*
 * Hero figure: the parabola y = x²/4 as a locus.
 * Focus F(0, 1), directrix d: y = −1. For any point P on the curve:
 *   |PF| = |PD|                    (equal-length ticks)
 *   the tangent at P bisects ∠FPD  (equal angle arcs)
 *   the tangent is the perpendicular bisector of FD; it meets FD on the x-axis
 *                                  (right-angle mark)
 * P travels slowly along the curve; everything is recomputed from P, so the
 * drawing stays exact at every moment. Static under prefers-reduced-motion.
 */

// Plot geometry — one unit is U px, origin at (OX, OY) in SVG coordinates.
const W = 560;
const H = 430;
const U = 50;
const OX = 280;
const OY = 290;
const X_RANGE = 5; // grid spans x ∈ [−5, 5]
const Y_MIN = -2;
const Y_MAX = 5;

const sx = (x: number) => OX + x * U;
const sy = (y: number) => OY - y * U;
const f = (x: number) => (x * x) / 4;

// Motion of P: a(t) = AMP · sin(2πt / PERIOD + φ), starting at A0.
const AMP = 3.2;
const PERIOD = 18; // s
const A0 = 2.4;
const PHASE = Math.asin(A0 / AMP);
const DELAY = 1.8; // s — let the curve draw itself first
const TANGENT = 130; // px either side of P

type V = { x: number; y: number };
const add = (p: V, q: V): V => ({ x: p.x + q.x, y: p.y + q.y });
const sub = (p: V, q: V): V => ({ x: p.x - q.x, y: p.y - q.y });
const mul = (p: V, k: number): V => ({ x: p.x * k, y: p.y * k });
const unit = (p: V): V => {
  const l = Math.hypot(p.x, p.y) || 1;
  return { x: p.x / l, y: p.y / l };
};
/** Math coordinates → SVG coordinates. */
const toSvg = (p: V): V => ({ x: sx(p.x), y: sy(p.y) });
const r1 = (n: number) => n.toFixed(1);

const CURVE = (() => {
  let d = "";
  for (let x = -4.5; x <= 4.5001; x += 0.1) d += `${d ? "L" : "M"}${r1(sx(x))},${r1(sy(f(x)))}`;
  return d;
})();

const GRID = (() => {
  const major: string[] = [];
  const minor: string[] = [];
  for (let x = -X_RANGE; x <= X_RANGE; x += 0.5) {
    (Number.isInteger(x) ? major : minor).push(`M${sx(x)},${sy(Y_MAX + 0.4)}V${sy(Y_MIN - 0.4)}`);
  }
  for (let y = Y_MIN; y <= Y_MAX; y += 0.5) {
    (Number.isInteger(y) ? major : minor).push(`M${sx(-X_RANGE - 0.4)},${sy(y)}H${sx(X_RANGE + 0.4)}`);
  }
  return { major: major.join(""), minor: minor.join("") };
})();

/** Two short strokes across segment p→q at its midpoint (SVG coordinates): "equal length". */
function equalTicks(p: V, q: V) {
  const m = mul(add(p, q), 0.5);
  const along = unit(sub(q, p));
  const across = { x: -along.y, y: along.x };
  return [-2.5, 2.5]
    .map((o) => {
      const c = add(m, mul(along, o));
      const a = add(c, mul(across, 5));
      const b = add(c, mul(across, -5));
      return `M${r1(a.x)},${r1(a.y)}L${r1(b.x)},${r1(b.y)}`;
    })
    .join("");
}

/** Arc of radius r around c from direction u to direction v (SVG coordinates, angle < 180°). */
function arc(c: V, u: V, v: V, r: number) {
  const a = add(c, mul(u, r));
  const b = add(c, mul(v, r));
  const sweep = u.x * v.y - u.y * v.x > 0 ? 1 : 0;
  return `M${r1(a.x)},${r1(a.y)}A${r},${r} 0 0 ${sweep} ${r1(b.x)},${r1(b.y)}`;
}

function construction(a: number) {
  const P = { x: a, y: f(a) };
  const F = { x: 0, y: 1 };
  const D = { x: a, y: -1 };
  const M = { x: a / 2, y: 0 };

  const p = toSvg(P);
  const fp = toSvg(F);
  const dp = toSvg(D);
  const mp = toSvg(M);

  // Tangent at P, slope a/2 — a finite segment centred on P.
  const t = unit({ x: 1, y: -a / 2 }); // SVG direction (y down)
  const t1 = add(p, mul(t, -TANGENT));
  const t2 = add(p, mul(t, TANGENT));

  // Equal angles ∠FPT = ∠TPD (T on the tangent, between PF and PD).
  const toF = unit(sub(fp, p));
  const toD = unit(sub(dp, p));
  const bis = unit(add(toF, toD));
  // At the vertex the angle is a straight one and the arcs would jump sides:
  // fade them out there.
  const arcOpacity = Math.min(1, Math.max(0, (Math.abs(a) - 0.35) / 0.6));

  // Right angle between the tangent and FD at M.
  const alongT = mul(unit(sub(p, mp)), 8);
  const alongFD = mul(unit(sub(fp, mp)), 8);
  const c1 = add(mp, alongT);
  const c2 = add(c1, alongFD);
  const c3 = add(mp, alongFD);
  const square = `M${r1(c1.x)},${r1(c1.y)}L${r1(c2.x)},${r1(c2.y)}L${r1(c3.x)},${r1(c3.y)}`;

  // P's label sits inside the curve, away from the tangent and PF.
  const inward = unit({ x: -a / 2, y: -1 }); // SVG normal pointing into the parabola
  const side = a >= 0 ? 1 : -1;
  const label = add(p, add(mul(inward, 22), { x: side * 10, y: 0 }));

  return {
    p,
    fp,
    dp,
    mp,
    tangent: `M${r1(t1.x)},${r1(t1.y)}L${r1(t2.x)},${r1(t2.y)}`,
    ticks: equalTicks(p, fp) + equalTicks(p, dp),
    arcs: arc(p, toF, bis, 26) + arc(p, bis, toD, 26),
    arcOpacity,
    square,
    label,
    side,
  };
}

const halo = "[paint-order:stroke] stroke-surface";

export function ParabolaFigure({
  labels,
}: {
  labels: { number: string; caption: string; description: string };
}) {
  const [a, setA] = useState(A0);
  const clipId = useId();
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let visible = true;
    let elapsed = -DELAY;
    let last = performance.now();
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(svg);

    const tick = (now: number) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      if (visible) {
        elapsed += dt;
        if (elapsed > 0) setA(AMP * Math.sin((2 * Math.PI * elapsed) / PERIOD + PHASE));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  const c = construction(a);
  const yDir = sy(-1);

  return (
    <figure className="w-full">
      <div className="overflow-hidden rounded-lg bg-surface ring-1 ring-line">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={labels.description}
          className="block h-auto w-full select-none"
        >
          <defs>
            <clipPath id={clipId}>
              <rect x="0" y="0" width={W} height={H} />
            </clipPath>
          </defs>

          {/* Graph paper */}
          <path d={GRID.minor} className="stroke-grid" strokeWidth="1" fill="none" />
          <path d={GRID.major} className="stroke-line" strokeWidth="1" fill="none" />

          {/* Axes */}
          <g className="stroke-ink-3" strokeWidth="1.25">
            <line x1={sx(-X_RANGE - 0.3)} y1={OY} x2={sx(X_RANGE + 0.3)} y2={OY} />
            <line x1={OX} y1={sy(Y_MIN - 0.3)} x2={OX} y2={sy(Y_MAX + 0.3)} />
          </g>
          <g className="fill-ink-3">
            <path d={`M${sx(X_RANGE + 0.3) + 8},${OY} l-9,-4.5 v9 z`} />
            <path d={`M${OX},${sy(Y_MAX + 0.3) - 8} l-4.5,9 h9 z`} />
          </g>
          <g className={`fill-ink-2 font-math ${halo}`} strokeWidth="5" strokeLinejoin="round" fontSize="20" fontStyle="italic">
            <text x={sx(X_RANGE + 0.3) + 2} y={OY + 24} textAnchor="end">x</text>
            <text x={OX + 12} y={sy(Y_MAX + 0.3) + 4}>y</text>
            <text x={OX - 8} y={OY + 20} textAnchor="end" fontStyle="normal">O</text>
          </g>

          {/* Directrix d: y = −1 */}
          <line x1={sx(-X_RANGE - 0.3)} y1={yDir} x2={sx(X_RANGE + 0.3)} y2={yDir} className="stroke-ink-3" strokeWidth="1.5" strokeDasharray="7 6" />
          <text x={sx(-X_RANGE) + 2} y={yDir - 10} className={`fill-ink-2 font-math ${halo}`} strokeWidth="5" strokeLinejoin="round" fontSize="20">
            <tspan fontStyle="italic">d</tspan>
            <tspan>: </tspan>
            <tspan fontStyle="italic">y</tspan>
            <tspan> = −1</tspan>
          </text>

          {/* The parabola — draws itself once */}
          <path
            d={CURVE}
            pathLength={1}
            fill="none"
            className="stroke-brand motion-safe:animate-draw motion-safe:[stroke-dasharray:1]"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text x={sx(-3.3)} y={sy(4.35)} className={`fill-brand font-math ${halo}`} strokeWidth="5" strokeLinejoin="round" fontSize="21">
            <tspan fontStyle="italic">y</tspan>
            <tspan> = </tspan>
            <tspan fontStyle="italic">x</tspan>
            <tspan dy="-8" fontSize="14">2</tspan>
            <tspan dy="8">/4</tspan>
          </text>

          {/* The construction around P */}
          <g clipPath={`url(#${clipId})`} className="motion-safe:animate-fade motion-safe:[animation-delay:1.1s]">
            {/* FD and the right angle where the tangent crosses it (on the x-axis) */}
            <line x1={c.fp.x} y1={c.fp.y} x2={c.dp.x} y2={c.dp.y} className="stroke-ink/30" strokeWidth="1.25" strokeDasharray="3 4" />
            <path d={c.square} fill="none" className="stroke-ink-3" strokeWidth="1.25" />

            {/* Tangent at P */}
            <path d={c.tangent} className="stroke-gold-deep" strokeWidth="1.75" />

            {/* Equal angles */}
            <path d={c.arcs} fill="none" className="stroke-gold-deep" strokeWidth="1.5" style={{ opacity: c.arcOpacity }} />

            {/* |PF| = |PD| */}
            <line x1={c.p.x} y1={c.p.y} x2={c.fp.x} y2={c.fp.y} className="stroke-ink" strokeWidth="1.75" />
            <line x1={c.p.x} y1={c.p.y} x2={c.dp.x} y2={c.dp.y} className="stroke-ink" strokeWidth="1.75" />
            <path d={c.ticks} className="stroke-ink" strokeWidth="1.75" strokeLinecap="round" />

            {/* Points */}
            <circle cx={c.dp.x} cy={c.dp.y} r="4.5" className="fill-ink" />
            <circle cx={c.fp.x} cy={c.fp.y} r="5.5" className="fill-gold-deep stroke-surface" strokeWidth="2" />
            <circle cx={c.p.x} cy={c.p.y} r="7" className="fill-surface stroke-brand" strokeWidth="3" />

            {/* Labels */}
            <g className={`fill-ink font-math ${halo}`} strokeWidth="5" strokeLinejoin="round" fontSize="23" fontStyle="italic">
              <text x={c.label.x} y={c.label.y + 6} textAnchor={c.side > 0 ? "start" : "end"}>P</text>
              <text x={c.fp.x - c.side * 12} y={c.fp.y - 9} textAnchor={c.side > 0 ? "end" : "start"}>F</text>
              <text x={c.dp.x} y={c.dp.y + 24} textAnchor="middle">D</text>
            </g>
          </g>
        </svg>
      </div>

      <figcaption className="mt-3.5 flex items-baseline justify-between gap-6 px-0.5 text-sm text-ink-3">
        <span className="text-pretty">
          <span className="font-semibold text-ink-2">{labels.number}.</span> {labels.caption}
        </span>
        <span className="shrink-0 font-math text-base whitespace-nowrap text-ink-2">
          |<i>PF</i>| = |<i>PD</i>|
        </span>
      </figcaption>
    </figure>
  );
}
