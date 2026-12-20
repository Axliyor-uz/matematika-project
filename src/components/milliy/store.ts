"use client";

import type { Locale } from "@/i18n/config";
import { createStore, useStore } from "@/lib/local-store";
import type { MilliyAttempt } from "@/content/milliy/types";

/*
 * No backend: finished attempts, sittings in progress and the chosen language
 * live in this browser's localStorage.
 */

export { useStore };

const NONE: never[] = [];

export const attempts = createStore<MilliyAttempt[]>("milliy:attempts:v1", NONE);

/** A sitting in progress, so a reload or a closed tab picks up where it stopped. */
export type MilliySession = {
  paperId: string;
  lang: Locale;
  /** Index into the paper's slots. */
  current: number;
  startedAt: number;
  endsAt: number;
  answers: Record<string, string>;
  flagged: string[];
};

export const sessions = createStore<Record<string, MilliySession>>("milliy:sessions:v1", {});

export function saveAttempt(attempt: MilliyAttempt) {
  attempts.set((list) => [attempt, ...list].slice(0, 40));
}

export function clearSession(paperId: string) {
  sessions.set((map) => {
    const next = { ...map };
    delete next[paperId];
    return next;
  });
}

/**
 * The section's own language. The site may serve only Uzbek, but the paper,
 * like the real exam, can be read in Uzbek, Russian or English.
 */
export const chosenLang = createStore<Locale | null>("milliy:lang:v1", null);

export function useMilliyLang(fallback: Locale): Locale {
  return useStore(chosenLang) ?? fallback;
}
