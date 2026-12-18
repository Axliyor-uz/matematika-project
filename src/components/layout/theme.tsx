"use client";

import { useServerInsertedHTML } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { MoonStarsIcon, SunIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

/*
 * Light / dark theme.
 * - The choice is stored in localStorage ("theme"); without one, the OS setting wins.
 * - An inline script applies the `dark` class on <html> before the first paint,
 *   so a dark-mode visitor never sees a light flash and the page stays static.
 */

const STORAGE_KEY = "theme";

const bootScript = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}");var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

/** Injects the boot script once, into the initial HTML (no React script warning). */
export function ThemeScript() {
  const inserted = useRef(false);
  useServerInsertedHTML(() => {
    if (inserted.current) return null;
    inserted.current = true;
    return <script dangerouslySetInnerHTML={{ __html: bootScript }} />;
  });

  // Follow OS changes until the visitor picks a theme themselves.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      try {
        if (!localStorage.getItem(STORAGE_KEY)) document.documentElement.classList.toggle("dark", mq.matches);
      } catch {
        /* storage unavailable */
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return null;
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

const isDark = () => document.documentElement.classList.contains("dark");

export function useTheme() {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  const setDark = (next: boolean) => {
    const apply = () => {
      document.documentElement.classList.toggle("dark", next);
      try {
        localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
      } catch {
        /* the theme still applies for this visit */
      }
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // A short cross-fade instead of a hard cut (where supported).
    if (document.startViewTransition && !reduce) document.startViewTransition(apply);
    else apply();
  };

  return { dark, setDark };
}

/**
 * Day / night switch: a soft pill with a raised white knob.
 * Day: lavender-grey track, knob on the left with an orange sun, a faint moon
 * waiting on the right. Night: slate-indigo track, knob on the right with a
 * blue moon, a faint sun on the left.
 * Position and colours come from the `dark` class (CSS), so the first paint
 * is already right; React state only drives `aria-checked`.
 */
export function ThemeToggle({
  labels,
  className,
}: {
  labels: { light: string; dark: string; toggle: string };
  className?: string;
}) {
  const { dark, setDark } = useTheme();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={labels.toggle}
      title={dark ? labels.dark : labels.light}
      onClick={() => setDark(!isDark())}
      className={cn(
        "group/theme relative isolate h-8 w-[4.25rem] shrink-0 rounded-full transition-colors duration-500",
        "bg-switch-day inset-shadow-sm inset-shadow-switch-shadow/20",
        "dark:bg-switch-night dark:inset-shadow-switch-shadow/45",
        className,
      )}
    >
      {/* Faint icon of the other state, on the free side of the track */}
      <MoonStarsIcon
        aria-hidden="true"
        size={16}
        weight="bold"
        className="absolute top-1/2 right-[9px] -translate-y-1/2 text-switch-ghost-day transition-opacity duration-300 dark:opacity-0"
      />
      <SunIcon
        aria-hidden="true"
        size={16}
        weight="bold"
        className="absolute top-1/2 left-[9px] -translate-y-1/2 text-switch-ghost-night opacity-0 transition-opacity duration-300 dark:opacity-100"
      />

      {/* Knob: a touch larger than the track, like a physical switch */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute -top-0.5 -left-0.5 grid size-9 place-items-center rounded-full",
          "bg-linear-to-b from-switch-knob to-switch-knob-shade shadow-md shadow-switch-shadow/25",
          "transition-transform duration-500 ease-(--ease-spring) dark:translate-x-9",
          "group-hover/theme:shadow-lg group-active/theme:scale-95",
        )}
      >
        <SunIcon
          size={20}
          weight="bold"
          className="absolute text-switch-sun transition-[opacity,rotate] duration-500 dark:-rotate-90 dark:opacity-0"
        />
        <MoonStarsIcon
          size={19}
          weight="bold"
          className="absolute rotate-90 text-switch-moon opacity-0 transition-[opacity,rotate] duration-500 dark:rotate-0 dark:opacity-100"
        />
      </span>
    </button>
  );
}
