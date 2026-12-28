"use client";

import Link from "next/link";
import { ArrowLeftIcon, SpeakerHighIcon } from "@phosphor-icons/react";
import { useLayoutEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useKeyboardOpen } from "./hooks";

export interface FrameProps {
  /** The name of the page, for screen readers. */
  title: string;
  /** What the learner does now: "Choose the word". */
  step: string;
  /** "3 / 5", or null. */
  progress: string | null;
  /** How far the step is, from 0 to 1. */
  fraction?: number;
  back: { href: string; label: string };
}

/** What every screen of a session says about itself. `stage` comes before the name of the step: "Review". */
export type SessionFrame = Omit<FrameProps, "step"> & { stage?: string };

export const withStep = ({ stage, ...frame }: SessionFrame, name: string): FrameProps => ({
  ...frame,
  step: stage ? `${stage} · ${name}` : name,
});

/**
 * The screen of an exercise. It is exactly as high as the part of the screen that can be seen, so the keyboard
 * of a phone never covers the field or the buttons: they are directly above it. The question is in the middle,
 * and it scrolls when there is little room. It lies over the assistant's bubble (z-40), which would cover the
 * main button on a phone.
 */
export function Frame({
  title,
  step,
  progress,
  fraction,
  back,
  footer,
  text = false,
  children,
}: FrameProps & {
  footer: ReactNode;
  /** A page to read: the text can be selected, and the arrow keys scroll it at once. */
  text?: boolean;
  children: ReactNode;
}) {
  const keyboard = useKeyboardOpen();
  return (
    <main
      id="main"
      // A tap on a button must not close the keyboard. Only the field itself takes the focus.
      onMouseDown={(event) => {
        if (!text && !(event.target instanceof HTMLInputElement)) event.preventDefault();
      }}
      style={{ top: "var(--visible-top, 0px)", height: "var(--visible-height, 100dvh)" }}
      className="fixed inset-x-0 z-50 grid grid-rows-[auto_minmax(0,1fr)_auto] bg-paper pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]"
    >
      <h1 className="sr-only">{title}</h1>
      <div className="mx-auto w-full max-w-2xl px-2 pt-1 sm:pt-4">
        <div className="flex h-12 items-center gap-1">
          <Link
            href={back.href}
            aria-label={back.label}
            title={back.label}
            className="grid size-11 shrink-0 place-items-center rounded-full text-ink-2 hover:bg-sunken"
          >
            <ArrowLeftIcon size={20} weight="bold" />
          </Link>
          <p className="min-w-0 flex-1 truncate text-[15px] font-semibold text-ink">{step}</p>
          {progress && <p className="shrink-0 pr-3 text-sm font-medium text-ink-3 tabular-nums">{progress}</p>}
        </div>
        {fraction !== undefined && (
          <div aria-hidden="true" className="mx-3 h-1.5 overflow-hidden rounded-full bg-sunken">
            <div className="h-full rounded-full bg-brand transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${Math.round(fraction * 100)}%` }} />
          </div>
        )}
      </div>
      <div ref={text ? focusOnce : undefined} tabIndex={text ? -1 : undefined} className="min-h-0 overflow-y-auto overscroll-contain outline-none">
        <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col justify-center px-5 py-4">{children}</div>
      </div>
      <div className={cn("mx-auto w-full max-w-2xl px-3 pt-2 sm:px-5", keyboard ? "pb-1.5" : "pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-8")}>
        {footer}
      </div>
    </main>
  );
}

const focusOnce = (element: HTMLElement | null) => element?.focus({ preventScroll: true });

/**
 * With Cache Components, Next.js hides a page that the learner leaves and keeps its state. A session must not
 * come back like that: it would show old questions. So it goes away when the page is hidden, and starts from
 * the saved progress when the page is shown.
 */
export function WhileShown({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState(false);
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- "the page is shown" is only known in an effect
    setShown(true);
    return () => setShown(false);
  }, []);
  return shown ? children : <div aria-busy="true" className="min-h-dvh bg-paper" />;
}

export interface Action {
  label: string;
  disabled?: boolean;
  onPress: () => void;
}

const press =
  "inline-flex h-13 min-w-0 items-center justify-center gap-2 rounded-2xl px-3 text-[15px] font-semibold whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
export const wide = {
  main: cn(press, "w-full bg-brand text-on-brand hover:bg-brand-hover"),
  quiet: cn(press, "w-full bg-surface text-ink ring-1 ring-line-strong hover:bg-sunken"),
};

/** The row for the thumb, directly above the keyboard. The main button is at the right end. */
export function Buttons({
  listen,
  actions = [],
  main,
}: {
  /** The sound button: an icon, because four words do not fit on a phone. */
  listen?: Action & { speaking: boolean };
  actions?: readonly Action[];
  main: Action;
}) {
  return (
    <div className="flex gap-2">
      {listen && (
        <button
          type="button"
          aria-label={listen.label}
          title={listen.label}
          onClick={listen.onPress}
          className={cn(press, "w-14 shrink-0 text-brand ring-1 ring-line-strong", listen.speaking ? "bg-brand-soft" : "bg-surface hover:bg-brand-tint")}
        >
          <SpeakerHighIcon size={22} weight={listen.speaking ? "fill" : "duotone"} />
        </button>
      )}
      {actions.map((action) => (
        <button
          key={action.label}
          type="button"
          disabled={action.disabled}
          onClick={action.onPress}
          className={cn(press, "flex-1 bg-surface text-ink-2 ring-1 ring-line-strong hover:bg-sunken")}
        >
          {action.label}
        </button>
      ))}
      <button type="button" disabled={main.disabled} onClick={main.onPress} className={cn(press, "flex-[1.6] bg-brand text-on-brand hover:bg-brand-hover")}>
        {main.label}
      </button>
    </div>
  );
}
