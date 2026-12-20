"use client";

import { createStore, useStore } from "@/lib/local-store";
import type { SatAttempt, SatTest } from "@/content/sat/types";

/*
 * There is no backend yet: the teacher's own tests, finished attempts and
 * sittings in progress live in this browser's localStorage (see lib/local-store).
 */

export { useStore };

const NONE: never[] = [];

export const customTests = createStore<SatTest[]>("sat:tests:v1", NONE);
export const attempts = createStore<SatAttempt[]>("sat:attempts:v1", NONE);

/** A sitting in progress, so a reload or a closed tab can pick up where it stopped. */
export type SatSession = {
  testId: string;
  phase: "module1" | "review1" | "transition" | "module2" | "review2";
  route: "easier" | "harder" | null;
  current: number;
  endsAt: number;
  startedAt: number;
  answers: Record<string, string>;
  flagged: string[];
  crossed: Record<string, string[]>;
  seconds: Record<string, number>;
};

export const sessions = createStore<Record<string, SatSession>>("sat:sessions:v1", {});

export function saveAttempt(attempt: SatAttempt) {
  attempts.set((list) => [attempt, ...list].slice(0, 40));
}

export function clearSession(testId: string) {
  sessions.set((map) => {
    const next = { ...map };
    delete next[testId];
    return next;
  });
}

/** The teacher's target score for the level page. */
export const goal = createStore<number | null>("sat:goal:v1", null);
