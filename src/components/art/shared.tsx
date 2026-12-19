import { cn } from "@/lib/cn";

/**
 * Shared frame for the homepage illustrations: one 320×220 canvas, one stroke
 * width, round joins, colours only from the `art-*` tokens. Decorative only.
 */
export function Art({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 320 220"
      aria-hidden="true"
      focusable="false"
      fill="none"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-auto w-full overflow-visible", className)}
    >
      {children}
    </svg>
  );
}

/** Slow bobbing. A negative `delay` (ms) starts it mid-cycle, so neighbours drift apart. */
export function Bob({ delay = 0, children }: { delay?: number; children: React.ReactNode }) {
  return (
    <g className="animate-bob motion-reduce:animate-none" style={{ animationDelay: `${delay}ms` }}>
      {children}
    </g>
  );
}

/** A part that moves when the surrounding card (a `group`) is hovered or focused. */
export function OnHover({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <g
      className={cn(
        "origin-center transition-[translate,rotate,scale] duration-500 ease-(--ease-spring) [transform-box:fill-box] motion-reduce:transition-none",
        className,
      )}
    >
      {children}
    </g>
  );
}

/** Soft contact shadow every drawing stands on. */
export function Ground({ cx = 160, rx = 124 }: { cx?: number; rx?: number }) {
  return <ellipse cx={cx} cy={200} rx={rx} ry={7} stroke="none" className="fill-art-shadow" />;
}

/** Four-point twinkle. */
export function Twinkle({ x, y, r = 6, className = "fill-art-sun" }: { x: number; y: number; r?: number; className?: string }) {
  const k = r * 0.22;
  return (
    <path
      stroke="none"
      className={className}
      d={`M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`}
    />
  );
}

/** A flat book seen from the side, for stacks. */
export function Book({ x, y, w, h = 18, fill }: { x: number; y: number; w: number; h?: number; fill: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={3} className={cn(fill, "stroke-art-line")} />
      <path d={`M${x + 12} ${y}V${y + h}`} className="stroke-art-line" strokeWidth={1.5} />
      <path d={`M${x + w - 4} ${y + 5}H${x + 22}`} className="stroke-art-paper" strokeWidth={2} />
    </g>
  );
}

/** Laptop with a screen area for any content (drawn by `children`). */
export function Laptop({ x, y, w, h, children }: { x: number; y: number; w: number; h: number; children?: React.ReactNode }) {
  const lip = 12;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={8} className="fill-art-paper stroke-art-line" />
      <rect x={x + 8} y={y + 8} width={w - 16} height={h - 16} rx={3} stroke="none" className="fill-art-mint-1" />
      {children}
      <path d={`M${x - lip} ${y + h}H${x + w + lip}L${x + w + lip - 8} ${y + h + 12}H${x - lip + 8}Z`} className="fill-art-mint-2 stroke-art-line" />
      <path d={`M${x + w / 2 - 14} ${y + h}Q${x + w / 2} ${y + h + 5} ${x + w / 2 + 14} ${y + h}`} className="stroke-art-line" strokeWidth={1.5} />
    </g>
  );
}
