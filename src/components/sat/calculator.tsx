"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { all, create } from "mathjs";
import { DotsSixIcon, XIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

const math = create(all, { number: "number", precision: 14 });

type Line = { expr: string; result: string; fraction?: string };

/** "2/3" when a decimal is exactly a small fraction, so a typed answer can be entered either way. */
function asFraction(value: number): string | undefined {
  if (!Number.isFinite(value) || Number.isInteger(value)) return undefined;
  const f = math.fraction(value);
  const n = Number(f.n) * Number(f.s);
  const d = Number(f.d);
  return d <= 1000 && Math.abs(n / d - value) < 1e-12 ? `${n}/${d}` : undefined;
}

const KEYS: { label: string; insert?: string; action?: "clear" | "back" | "equals"; tone?: "op" | "go" | "soft" }[][] = [
  [{ label: "(", tone: "soft" }, { label: ")", tone: "soft" }, { label: "√", insert: "sqrt(", tone: "soft" }, { label: "xʸ", insert: "^", tone: "soft" }, { label: "π", insert: "pi", tone: "soft" }],
  [{ label: "7" }, { label: "8" }, { label: "9" }, { label: "÷", insert: "/", tone: "op" }, { label: "⌫", action: "back", tone: "soft" }],
  [{ label: "4" }, { label: "5" }, { label: "6" }, { label: "×", insert: "*", tone: "op" }, { label: "C", action: "clear", tone: "soft" }],
  [{ label: "1" }, { label: "2" }, { label: "3" }, { label: "−", insert: "-", tone: "op" }, { label: "ans", insert: "ans", tone: "soft" }],
  [{ label: "0" }, { label: "." }, { label: "x²", insert: "^2" }, { label: "+", tone: "op" }, { label: "=", action: "equals", tone: "go" }],
];

/** A floating scientific calculator; drag it by its top bar. */
export default function SatCalculator({ onClose }: { onClose: () => void }) {
  const [expr, setExpr] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [error, setError] = useState(false);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const ans = useRef(0);

  const evaluate = () => {
    if (!expr.trim()) return;
    try {
      const value = math.evaluate(expr.replace(/×/g, "*").replace(/÷/g, "/"), { ans: ans.current });
      const num = typeof value === "number" ? value : Number(math.number(value));
      if (!Number.isFinite(num)) throw new Error("not a number");
      ans.current = num;
      setLines((l) => [...l.slice(-5), { expr, result: math.format(num, { precision: 10 }), fraction: asFraction(num) }]);
      setExpr("");
      setError(false);
    } catch {
      setError(true);
    }
  };

  const press = (key: (typeof KEYS)[number][number]) => {
    setError(false);
    if (key.action === "clear") setExpr("");
    else if (key.action === "back") setExpr((e) => e.slice(0, -1));
    else if (key.action === "equals") evaluate();
    else setExpr((e) => e + (key.insert ?? key.label));
    input.current?.focus();
  };

  const startDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = box.current!.getBoundingClientRect();
    drag.current = { dx: e.clientX - rect.left, dy: e.clientY - rect.top };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const w = box.current!.offsetWidth;
    setPos({
      x: Math.min(window.innerWidth - w - 8, Math.max(8, e.clientX - drag.current.dx)),
      y: Math.min(window.innerHeight - 80, Math.max(8, e.clientY - drag.current.dy)),
    });
  };

  return (
    <div
      ref={box}
      role="dialog"
      aria-label="Calculator"
      style={pos ? { left: pos.x, top: pos.y } : undefined}
      className={cn(
        "fixed z-[60] w-[19rem] overflow-hidden rounded-2xl bg-surface shadow-pop ring-1 ring-line",
        !pos && "top-20 right-4",
      )}
    >
      <div
        onPointerDown={startDrag}
        onPointerMove={onDrag}
        onPointerUp={() => (drag.current = null)}
        className="flex cursor-grab touch-none items-center justify-between bg-ink px-3 py-2 text-paper active:cursor-grabbing"
      >
        <span className="flex items-center gap-1.5 text-[13px] font-semibold">
          <DotsSixIcon size={16} weight="bold" aria-hidden="true" /> Calculator
        </span>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onClose}
          aria-label="Close calculator"
          className="grid size-7 place-items-center rounded-lg hover:bg-paper/15"
        >
          <XIcon size={15} weight="bold" />
        </button>
      </div>

      <div className="min-h-24 space-y-1 bg-sunken px-3 py-2.5 text-right">
        {lines.length === 0 && <p className="pt-6 text-xs text-ink-3">Type or tap, then press Enter. Try sin(30 deg).</p>}
        {lines.slice(-3).map((l, i) => (
          <div key={i} className="leading-tight">
            <p className="truncate text-xs text-ink-3">{l.expr}</p>
            <p className="font-mono text-[15px] font-semibold text-ink">
              = {l.result}
              {l.fraction && <span className="ml-2 text-xs font-medium text-brand">= {l.fraction}</span>}
            </p>
          </div>
        ))}
      </div>

      <div className="p-2.5">
        <input
          ref={input}
          autoFocus
          value={expr}
          onChange={(e) => {
            setExpr(e.target.value);
            setError(false);
          }}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Enter") evaluate();
            if (e.key === "Escape") onClose();
          }}
          aria-label="Expression"
          aria-invalid={error}
          spellCheck={false}
          className={cn(
            "h-11 w-full rounded-xl bg-paper px-3 text-right font-mono text-base text-ink ring-1 ring-line outline-none focus:ring-2 focus:ring-brand",
            error && "ring-2 ring-bad focus:ring-bad",
          )}
        />
        <div className="mt-2 grid grid-cols-5 gap-1.5">
          {KEYS.flat().map((key) => (
            <button
              key={key.label}
              type="button"
              onClick={() => press(key)}
              className={cn(
                "h-10 rounded-lg text-[15px] font-semibold transition-[background-color,translate] active:translate-y-px",
                key.tone === "op" && "bg-brand-soft text-brand-ink hover:bg-brand-soft/70",
                key.tone === "go" && "bg-brand text-on-brand hover:bg-brand-hover",
                key.tone === "soft" && "bg-sunken text-ink-2 hover:bg-line",
                !key.tone && "bg-surface text-ink ring-1 ring-line hover:bg-sunken",
              )}
            >
              {key.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
