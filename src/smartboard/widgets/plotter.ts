import type { Mark } from "../math/analyze";
import type { Relation } from "../math/parse";
import { sampleCurve } from "../math/sample";
import type { Theme } from "../board/types";

/**
 * Canvas plotter. Math coordinates → pixels:
 *   sx = width / 2 + (x − cx) · scale          sy = height / 2 − (y − cy) · scale
 * (scale = pixels per unit, y grows upwards on screen).
 */
export type PlotView = { cx: number; cy: number; scale: number };
export type PlotCurve = { fn: (x: number) => number; color: string; relation: Relation; visible: boolean };

export const visibleRange = (v: PlotView, width: number, height: number) => ({
  x0: v.cx - width / 2 / v.scale,
  x1: v.cx + width / 2 / v.scale,
  y0: v.cy - height / 2 / v.scale,
  y1: v.cy + height / 2 / v.scale,
});

/** 1, 2 or 5 × 10ⁿ that gives roughly `count` steps over `range`. */
export function niceStep(range: number, count: number) {
  const raw = range / count;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / pow;
  return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * pow;
}

export function fmt(v: number) {
  if (Math.abs(v) < 1e-9) return "0";
  const s = Math.abs(v) >= 1e5 || Math.abs(v) < 1e-3 ? v.toExponential(2) : String(Math.round(v * 100) / 100);
  return s;
}

type DrawOptions = {
  width: number;
  height: number;
  dpr: number;
  view: PlotView;
  curves: PlotCurve[];
  /** Marks for the "=" curves, in order, followed by the intersections (see `analyze`). */
  marks: Mark[][];
  hoverX: number | null;
  theme: Theme;
};

export function drawPlot(ctx: CanvasRenderingContext2D, o: DrawOptions) {
  const { width, height, view, theme } = o;
  const ink = theme === "dark" ? "244,241,232" : "29,36,51";
  ctx.setTransform(o.dpr, 0, 0, o.dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const sx = (x: number) => width / 2 + (x - view.cx) * view.scale;
  const sy = (y: number) => height / 2 - (y - view.cy) * view.scale;
  const r = visibleRange(view, width, height);

  // --- grid and axes -----------------------------------------------------------
  const step = niceStep(width / view.scale, Math.max(3, width / 90));
  ctx.font = "11px var(--font-onest), sans-serif";
  ctx.lineWidth = 1;
  const minor = step / 5;
  ctx.strokeStyle = `rgba(${ink},0.06)`;
  ctx.beginPath();
  for (let x = Math.ceil(r.x0 / minor) * minor; x <= r.x1; x += minor) { ctx.moveTo(Math.round(sx(x)) + 0.5, 0); ctx.lineTo(Math.round(sx(x)) + 0.5, height); }
  for (let y = Math.ceil(r.y0 / minor) * minor; y <= r.y1; y += minor) { ctx.moveTo(0, Math.round(sy(y)) + 0.5); ctx.lineTo(width, Math.round(sy(y)) + 0.5); }
  ctx.stroke();
  ctx.strokeStyle = `rgba(${ink},0.16)`;
  ctx.beginPath();
  for (let x = Math.ceil(r.x0 / step) * step; x <= r.x1; x += step) { ctx.moveTo(Math.round(sx(x)) + 0.5, 0); ctx.lineTo(Math.round(sx(x)) + 0.5, height); }
  for (let y = Math.ceil(r.y0 / step) * step; y <= r.y1; y += step) { ctx.moveTo(0, Math.round(sy(y)) + 0.5); ctx.lineTo(width, Math.round(sy(y)) + 0.5); }
  ctx.stroke();

  const ax = Math.min(Math.max(sx(0), 0), width);
  const ay = Math.min(Math.max(sy(0), 0), height);
  ctx.strokeStyle = `rgba(${ink},0.7)`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, ay); ctx.lineTo(width, ay);
  ctx.moveTo(ax, 0); ctx.lineTo(ax, height);
  ctx.stroke();

  ctx.fillStyle = `rgba(${ink},0.65)`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  const labelY = Math.min(Math.max(ay + 4, 2), height - 14);
  for (let x = Math.ceil(r.x0 / step) * step; x <= r.x1; x += step) if (Math.abs(x) > step / 2) ctx.fillText(fmt(x), sx(x), labelY);
  ctx.textAlign = ax > width - 40 ? "right" : "left";
  ctx.textBaseline = "middle";
  const labelX = ax > width - 40 ? ax - 5 : ax + 5;
  for (let y = Math.ceil(r.y0 / step) * step; y <= r.y1; y += step) if (Math.abs(y) > step / 2) ctx.fillText(fmt(y), labelX, sy(y));
  ctx.textAlign = "right";
  ctx.fillText("0", ax - 4, ay + 9);

  // --- curves -------------------------------------------------------------------
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.clip();
  for (const c of o.curves) {
    if (!c.visible) continue;
    const pieces = sampleCurve(c.fn, { ...r, width });
    if (c.relation !== "=") {
      // Inequality: shade the side the relation points to, boundary dashed if strict.
      const below = c.relation === "<" || c.relation === "<=";
      ctx.fillStyle = c.color + "33";
      for (const piece of pieces) {
        if (piece.length < 2) continue;
        ctx.beginPath();
        ctx.moveTo(sx(piece[0].x), below ? height : 0);
        for (const p of piece) ctx.lineTo(sx(p.x), Math.min(height * 4, Math.max(-height * 3, sy(p.y))));
        ctx.lineTo(sx(piece[piece.length - 1].x), below ? height : 0);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = "round";
    ctx.setLineDash(c.relation === "<" || c.relation === ">" ? [7, 6] : []);
    for (const piece of pieces) {
      if (piece.length < 2) continue;
      ctx.beginPath();
      piece.forEach((p, i) => {
        const y = Math.min(height * 4, Math.max(-height * 3, sy(p.y))); // clamp huge values (asymptotes) so the path stays sane
        if (i) ctx.lineTo(sx(p.x), y);
        else ctx.moveTo(sx(p.x), y);
      });
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  ctx.restore();

  // --- marks: roots, extrema, intersections --------------------------------------
  const all = o.marks.flat();
  for (const m of all) {
    const px = sx(m.x), py = sy(m.y);
    if (px < -4 || px > width + 4 || py < -4 || py > height + 4) continue;
    ctx.fillStyle = m.kind === "intersection" ? "#ffd24d" : `rgb(${ink})`;
    ctx.strokeStyle = theme === "dark" ? "#14201c" : "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // --- hover readout -----------------------------------------------------------------
  if (o.hoverX !== null) {
    const hx = o.hoverX;
    ctx.strokeStyle = `rgba(${ink},0.35)`;
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(hx + 0.5, 0);
    ctx.lineTo(hx + 0.5, height);
    ctx.stroke();
    ctx.setLineDash([]);
    const x = view.cx + (hx - width / 2) / view.scale;
    const lines: { text: string; color: string; y: number }[] = [];
    for (const c of o.curves) {
      if (!c.visible) continue;
      const y = c.fn(x);
      if (!Number.isFinite(y)) continue;
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.arc(hx, sy(y), 5, 0, Math.PI * 2);
      ctx.fill();
      lines.push({ text: `(${fmt(x)}; ${fmt(y)})`, color: c.color, y: sy(y) });
    }
    ctx.font = "600 12px var(--font-onest), sans-serif";
    ctx.textAlign = hx > width - 110 ? "right" : "left";
    ctx.textBaseline = "bottom";
    for (const l of lines) {
      ctx.fillStyle = theme === "dark" ? "rgba(20,32,28,0.85)" : "rgba(255,255,255,0.9)";
      const tw = ctx.measureText(l.text).width + 8;
      const bx = hx > width - 110 ? hx - 10 - tw : hx + 10;
      ctx.fillRect(bx, l.y - 24, tw, 18);
      ctx.fillStyle = l.color;
      ctx.textAlign = "left";
      ctx.fillText(l.text, bx + 4, l.y - 9);
    }
  }
}

/** The mark under the pointer, if any (for the "root (1.73; 0)" label). */
export function markNear(marks: Mark[][], view: PlotView, width: number, height: number, px: number, py: number) {
  let best: Mark | null = null;
  let bestD = 12;
  for (const m of marks.flat()) {
    const d = Math.hypot(width / 2 + (m.x - view.cx) * view.scale - px, height / 2 - (m.y - view.cy) * view.scale - py);
    if (d < bestD) { best = m; bestD = d; }
  }
  return best;
}
