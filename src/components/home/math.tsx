import { Fragment } from "react";
import { STIX_Two_Text } from "next/font/google";
import { cn } from "@/lib/cn";

/**
 * Typeface for mathematical notation on the homepage. Loaded here (not in the
 * root layout) so only routes that show formulas download it.
 * Apply `mathFont.variable` on an ancestor, then use `font-math`.
 */
export const mathFont = STIX_Two_Text({
  variable: "--font-stix",
  subsets: ["latin", "greek"],
  style: ["normal", "italic"],
  display: "swap",
});

/** Words typeset upright, as in print: sin θ, not *sin* θ. */
const FUNCTIONS = /^(sin|cos|tan|cot|log|ln|lim|max|min)$/;

/**
 * A formula in textbook style: single letters (Latin and Greek) are italic,
 * function names and numbers upright, `^2` becomes a superscript and a hyphen
 * becomes a true minus sign.
 */
export function M({ children, className }: { children: string; className?: string }) {
  const tokens = children.replace(/-/g, "−").match(/[A-Za-z]{2,}|[A-Za-zα-ω]|\^\d+|[^A-Za-zα-ω^]+/g) ?? [];
  return (
    <span className={cn("font-math", className)}>
      {tokens.map((tok, i) => {
        if (tok.startsWith("^")) return <sup key={i} className="text-[0.72em]">{tok.slice(1)}</sup>;
        if (FUNCTIONS.test(tok)) return <span key={i}>{tok}</span>;
        // "ab" is a product of two variables: each letter is italic on its own.
        if (/^[A-Za-zα-ω]+$/.test(tok)) return [...tok].map((ch, j) => <i key={`${i}.${j}`}>{ch}</i>);
        return <Fragment key={i}>{tok}</Fragment>;
      })}
    </span>
  );
}

/** Prose with inline formulas between `$…$`, e.g. "If $a + b = 3$, then…". */
export function MathText({ children, className }: { children: string; className?: string }) {
  const parts = children.split("$");
  return (
    <span className={className}>
      {parts.map((part, i) =>
        i % 2 ? (
          // Short formulas never break across lines; long ones may wrap at spaces.
          <M key={i} className={cn("text-[1.08em]", part.length <= 24 && "whitespace-nowrap")}>
            {part}
          </M>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </span>
  );
}
