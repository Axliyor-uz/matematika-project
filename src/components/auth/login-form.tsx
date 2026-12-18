"use client";

import { useId, useState } from "react";
import { EyeIcon, EyeSlashIcon, InfoIcon } from "@phosphor-icons/react";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { cn } from "@/lib/cn";
import { pill } from "@/lib/pill";

const field =
  "h-12 w-full rounded-xl bg-paper px-4 text-[15px] text-ink ring-1 ring-line-strong transition-[box-shadow,background-color] placeholder:text-ink-4 hover:ring-ink-4 focus:bg-surface focus:ring-2 focus:ring-brand focus:outline-none";

/**
 * Sign-in form. There is no account backend yet: a valid submit explains that
 * instead of pretending to sign in.
 */
export function LoginForm({ labels }: { labels: Dictionary["auth"]["login"] }) {
  const id = useId();
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  return (
    <form
      className="mt-7 grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
      }}
    >
      <div className="grid gap-2">
        <label htmlFor={`${id}-login`} className="text-sm font-semibold text-ink">
          {labels.identifier}
        </label>
        <input
          id={`${id}-login`}
          name="login"
          type="text"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          placeholder={labels.identifierHint}
          className={field}
        />
      </div>

      <div className="grid gap-2">
        <label htmlFor={`${id}-password`} className="text-sm font-semibold text-ink">
          {labels.password}
        </label>
        <div className="relative">
          <input
            id={`${id}-password`}
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            className={cn(field, "pr-12")}
          />
          <button
            type="button"
            aria-label={showPassword ? labels.hidePassword : labels.showPassword}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((v) => !v)}
            className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-ink-3 transition-colors hover:bg-sunken hover:text-ink"
          >
            {showPassword ? <EyeSlashIcon size={20} /> : <EyeIcon size={20} />}
          </button>
        </div>
      </div>

      <button type="submit" className={cn(pill.base, pill.lg, pill.primary, "mt-1 w-full")}>
        {labels.submit}
      </button>

      <p role="status" className={cn(!submitted && "sr-only")}>
        {submitted && (
          <span className="flex gap-2.5 rounded-xl bg-brand-tint p-3.5 text-sm leading-snug text-brand-ink ring-1 ring-brand-soft">
            <InfoIcon size={18} weight="fill" className="mt-px shrink-0 text-brand" />
            {labels.unavailable}
          </span>
        )}
      </p>
    </form>
  );
}
