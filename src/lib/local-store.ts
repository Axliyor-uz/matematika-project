"use client";

import { useSyncExternalStore } from "react";

/*
 * A tiny store over one localStorage key, read by React with
 * useSyncExternalStore: every open view updates together, also across tabs.
 * Used where there is no backend yet (SAT, Milliy sertifikat).
 */

export function createStore<T>(key: string, fallback: T) {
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

export type Store<T> = ReturnType<typeof createStore<T>>;

/** Reads a store in a component; the server and the first render see the empty value. */
export function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, () => store.fallback);
}
