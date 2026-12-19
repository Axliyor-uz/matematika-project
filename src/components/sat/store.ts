"use client";

import { useSyncExternalStore } from "react";
import type { SatAttempt, SatTest } from "@/content/sat/types";

/*
 * There is no backend yet: the teacher's own tests, finished attempts and
 * sittings in progress live in this browser's localStorage. Each key is a
 * small store that React reads with useSyncExternalStore, so every open view
 * updates together, also across tabs.
 */

function createStore<T>(key: string, fallback: T) {
  const listeners = new Set<() => void>();
  let raw: string | null | undefined;
  let value: T = fallback;

  const read = (): T => {
    const next = localStorage.getItem(key);
    if (next !== raw) {
      raw = next;
      try {
        value = next ? (JSON.parse(next) as T) : fallback;
      } catch {
        value = fallback;
      }
    }
    return value;
  };

  const notify = () => listeners.forEach((fn) => fn());

  return {
    get: () => (typeof window === "undefined" ? fallback : read()),
    set(update: T | ((prev: T) => T)) {
      const next = typeof update === "function" ? (update as (p: T) => T)(read()) : update;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* storage full or private mode: keep working in memory */
        raw = undefined;
        value = next;
      }
      notify();
    },
    subscribe(fn: () => void) {
      listeners.add(fn);
      const onStorage = (e: StorageEvent) => e.key === key && fn();
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(fn);
        window.removeEventListener("storage", onStorage);
      };
    },
    fallback,
  };
}

type Store<T> = ReturnType<typeof createStore<T>>;

/** Reads a store in a component; the server and the first render see the empty value. */
export function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, () => store.fallback);
}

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
