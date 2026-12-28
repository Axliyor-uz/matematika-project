"use client";

import { useEffect, useEffectEvent, useSyncExternalStore } from "react";
import { dayKey, type DayKey } from "@/content/sat/vocab/review";

function subscribeToDay(listener: () => void) {
  const timer = setInterval(listener, 30_000);
  document.addEventListener("visibilitychange", listener);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", listener);
  };
}

/** Today's date, also when the page stays open over midnight. "" on the server, which has no "today" for the learner. */
export function useToday(): DayKey {
  return useSyncExternalStore(subscribeToDay, () => dayKey(), () => "");
}

/**
 * Single keys as shortcuts, for screens where nothing is typed: useKeys({ Enter: start, y: yes }).
 * Enter on a button or a link already presses it.
 */
export function useKeys(keys: Record<string, (() => void) | undefined>) {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.repeat || event.isComposing) return;
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const target = event.target as HTMLElement;
    if (target.closest("textarea, select, input, [role=dialog]")) return;
    if (event.key === "Enter" && target.closest("a, button")) return;
    const action = keys[event.key] ?? keys[event.key.toLowerCase()];
    if (!action) return;
    event.preventDefault();
    action();
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
}

/* ── The part of the screen that can be seen ─────────────────────────────── */

let keyboard = false;

function look() {
  const view = window.visualViewport;
  // Two fingers make the page larger. The layout stays as it is.
  if (view && Math.abs(view.scale - 1) > 0.01) return;
  const width = Math.round(view?.width ?? window.innerWidth);
  const height = Math.round(view?.height ?? window.innerHeight);
  const { style } = document.documentElement;
  style.setProperty("--visible-top", `${Math.max(0, Math.round(view?.offsetTop ?? 0))}px`);
  style.setProperty("--visible-height", `${height}px`);
  const { width: a, height: b } = window.screen;
  // Without the keyboard only the bars of the browser are missing. That is never a third of the screen.
  const whole = width > Math.min(a, b) + 1 ? Math.min(a, b) : Math.max(a, b);
  keyboard = matchMedia("(pointer: coarse)").matches && height < whole * 0.65;
}

function subscribeToView(tell: () => void) {
  const controller = new AbortController();
  const { signal } = controller;
  const change = () => {
    look();
    tell();
  };
  window.visualViewport?.addEventListener("resize", change, { signal });
  window.visualViewport?.addEventListener("scroll", change, { signal });
  window.addEventListener("resize", change, { signal });
  change();
  return () => {
    controller.abort();
    document.documentElement.style.removeProperty("--visible-top");
    document.documentElement.style.removeProperty("--visible-height");
  };
}

/**
 * Follows the part of the screen that is really visible, and writes it to --visible-top and --visible-height.
 * On Android the keyboard makes the page lower, but on an iPhone it only covers the page, and the browser can
 * push the page up. visualViewport knows both. True while the keyboard of a phone is open.
 */
export function useKeyboardOpen(): boolean {
  return useSyncExternalStore(subscribeToView, () => keyboard, () => false);
}
