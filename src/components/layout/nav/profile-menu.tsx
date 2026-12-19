"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { CaretDownIcon, GearSixIcon, UserCircleIcon } from "@phosphor-icons/react";
import { Avatar } from "@/components/account/avatar";
import { cn } from "@/lib/cn";
import type { NavAccount } from "./types";

/**
 * Signed-in account: avatar + name; opens Profile and Settings.
 * Open state, outside click, Escape and arrow keys are handled by MainNav,
 * which keeps one header popover open at a time.
 */
export function ProfileMenu({
  account,
  label,
  open,
  panelId,
  onToggle,
  onNavigate,
  triggerRef,
  panelRef,
  onTriggerKeyDown,
  onPanelKeyDown,
}: {
  account: NavAccount;
  /** Accessible name of the popover ("Account menu"). */
  label: string;
  open: boolean;
  panelId: string;
  onToggle: () => void;
  onNavigate: () => void;
  triggerRef: (el: HTMLButtonElement | null) => void;
  panelRef: (el: HTMLDivElement | null) => void;
  onTriggerKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
  onPanelKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void;
}) {
  const items = [
    { link: account.profile, icon: UserCircleIcon },
    { link: account.settings, icon: GearSixIcon },
  ];

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        data-nav-top
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        onKeyDown={onTriggerKeyDown}
        className={cn(
          "flex h-10 items-center gap-2 rounded-full p-1 transition-colors sm:pr-3",
          open ? "bg-sunken" : "hover:bg-sunken",
        )}
      >
        <Avatar name={account.name} className="size-8 text-[13px]" />
        <span className="max-w-36 truncate text-[15px] font-semibold text-ink max-sm:sr-only">{account.name}</span>
        <CaretDownIcon
          aria-hidden="true"
          size={12}
          weight="bold"
          className={cn(
            "text-ink-3 transition-transform duration-300 ease-(--ease-out-quart) max-sm:hidden",
            open && "rotate-180",
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            id={panelId}
            role="group"
            aria-label={label}
            onKeyDown={onPanelKeyDown}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
            transition={{ duration: 0.2, ease: [0.25, 1, 0.5, 1] }}
            className="absolute top-[calc(100%+10px)] right-0 z-50 w-64 origin-top-right rounded-2xl bg-surface p-2 shadow-pop ring-1 ring-line"
          >
            <div className="flex items-center gap-3 px-2.5 pt-2 pb-3">
              <Avatar name={account.name} className="size-10 text-[15px]" />
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold text-ink">{account.name}</p>
                {account.role !== account.name && <p className="truncate text-[13px] text-ink-3">{account.role}</p>}
              </div>
            </div>
            <ul className="border-t border-line pt-1.5">
              {items.map(({ link, icon: Icon }) => (
                <li key={link.key}>
                  <Link
                    href={link.href}
                    onClick={onNavigate}
                    className="flex h-11 items-center gap-3 rounded-xl px-2.5 text-[15px] font-medium text-ink-2 transition-colors hover:bg-sunken hover:text-ink focus-visible:bg-sunken"
                  >
                    <Icon aria-hidden="true" size={20} className="text-ink-3" />
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
