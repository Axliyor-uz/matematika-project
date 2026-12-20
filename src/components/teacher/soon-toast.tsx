"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HourglassMediumIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

/*
 * "Coming soon" without greying anything out: every material looks ready, and
 * pressing one that is not made yet shows a short notice at the bottom of the
 * screen. One <SoonToaster> in the teacher layout; anything can call showSoon(name).
 */

type Notice = { id: number; name: string };

let next = 0;
const listeners = new Set<(n: Notice) => void>();

export function showSoon(name: string) {
  const notice = { id: ++next, name };
  listeners.forEach((fn) => fn(notice));
}

export function SoonToaster({
  title,
  text,
  sidebar = false,
}: {
  title: string;
  text: string;
  /** Centre the notice beside the teacher sidebar instead of on the whole screen. */
  sidebar?: boolean;
}) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const on = (n: Notice) => setNotice(n);
    listeners.add(on);
    return () => void listeners.delete(on);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 2800);
    return () => clearTimeout(timer);
  }, [notice]);

  return (
    <div aria-live="polite" role="status" className={cn("pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4", sidebar && "lg:pl-[18rem] collapsed:pl-[5rem]")}>
      <AnimatePresence>
        {notice && (
          <motion.div
            key={notice.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.15 } }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl bg-ink py-3 pr-5 pl-3 text-paper shadow-pop"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold text-gold-ink">
              <HourglassMediumIcon aria-hidden="true" size={22} weight="duotone" className="motion-safe:animate-[spin_2.4s_ease-in-out_1]" />
            </span>
            <span className="min-w-0">
              <span className="block text-[15px] leading-tight font-semibold">{title}</span>
              <span className="mt-0.5 block text-[13.5px] leading-snug text-paper/75">{text.replace("{name}", notice.name)}</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** A button styled like a ready link; pressing it shows the "coming soon" notice. */
export function SoonButton({
  name,
  className,
  children,
  label,
}: {
  name: string;
  className?: string;
  children: ReactNode;
  label?: string;
}) {
  return (
    <button type="button" aria-label={label} onClick={() => showSoon(name)} className={cn("cursor-pointer text-left", className)}>
      {children}
    </button>
  );
}
