import { cn } from "@/lib/cn";

/** Frame for account pages (profile, settings): heading, lead and a card. */
export function AccountPage({
  title,
  text,
  children,
  className,
  inset = false,
}: {
  title: string;
  text: string;
  children: React.ReactNode;
  className?: string;
  /** Inside an app shell (teacher sidebar): no centring or page padding. */
  inset?: boolean;
}) {
  return (
    <div className={inset ? "w-full max-w-3xl" : "mx-auto w-full max-w-3xl px-4 pt-10 pb-20 sm:px-6 sm:pt-14"}>
      <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.028em]">{title}</h1>
      <p className="mt-2 text-lead text-ink-2">{text}</p>
      <div className={cn("mt-8 overflow-hidden rounded-[1.25rem] bg-surface shadow-card ring-1 ring-line", className)}>
        {children}
      </div>
    </div>
  );
}

/** One labelled row inside an account card. */
export function AccountRow({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 sm:px-6 sm:py-5">
      <div className="min-w-0">
        <p className="text-[15px] font-semibold text-ink">{label}</p>
        {hint && <p className="mt-0.5 text-sm text-ink-3">{hint}</p>}
      </div>
      <div className="text-[15px] text-ink-2">{children}</div>
    </div>
  );
}
