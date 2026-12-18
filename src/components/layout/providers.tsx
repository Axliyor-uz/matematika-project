"use client";

import { MotionConfig } from "motion/react";
import { ThemeScript } from "./theme";

/** Theme boot script + the OS "reduce motion" setting for every Motion animation. */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeScript />
      {children}
    </MotionConfig>
  );
}
