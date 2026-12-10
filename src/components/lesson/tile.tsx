"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { CheckIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

export type TileState = "idle" | "right" | "wrong" | "dim";

/**
 * A picture button for the youngest learners: big, round, and it shows at a
 * glance whether it was right (green) or wrong (red, shakes). Change `shake`
 * to replay the shake.
 */
export function Tile({
  label,
  state = "idle",
  shake = 0,
  onClick,
  className,
  children,
}: {
  label: string;
  state?: TileState;
  shake?: number;
  onClick?: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.button
      key={state === "wrong" ? `w${shake}` : "t"}
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={state === "right" || state === "dim" || !onClick}
      animate={state === "wrong" ? { x: [0, -8, 8, -5, 5, 0] } : undefined}
      transition={{ duration: 0.4 }}
      className={cn(
        "relative grid place-items-center rounded-2xl border-2 border-book-line bg-white p-1.5 shadow-[0_4px_0_var(--color-book-line)] transition-[translate,border-color,opacity] sm:p-2.5",
        state === "idle" && onClick && "hover:-translate-y-0.5 hover:border-book-orange active:translate-y-0.5",
        state === "right" && "border-good bg-good-soft shadow-[0_4px_0_var(--color-good-deep)]",
        state === "wrong" && "border-bad bg-bad-soft shadow-[0_4px_0_var(--color-bad)]",
        state === "dim" && "opacity-40",
        className,
      )}
    >
      {children}
      {state === "right" && (
        <span className="absolute -top-2 -right-2 grid size-7 place-items-center rounded-full bg-good-deep text-white">
          <CheckIcon weight="bold" size={16} />
        </span>
      )}
    </motion.button>
  );
}
