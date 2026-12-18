import type { Icon } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

/**
 * A simple public page (About, News, Contact): title, lead and an honest
 * status card until the real content is ready.
 */
export function InfoPage({
  icon: PageIcon,
  title,
  text,
  status,
  tone = "brand",
}: {
  icon: Icon;
  title: string;
  text: string;
  status: string;
  tone?: "brand" | "uni" | "gold";
}) {
  const tones = {
    brand: { panel: "bg-brand-tint", icon: "text-brand" },
    uni: { panel: "bg-uni-soft", icon: "text-uni" },
    gold: { panel: "bg-gold-soft", icon: "text-gold-deep" },
  }[tone];

  return (
    <div className="relative isolate">
      <div aria-hidden="true" className="bg-graph pointer-events-none absolute inset-x-0 top-0 -z-10 h-[28rem]" />
      <div className="mx-auto max-w-3xl px-4 pt-14 pb-24 sm:px-6 sm:pt-20">
        <h1 className="text-title">{title}</h1>
        <p className="mt-4 max-w-2xl text-lead text-ink-2">{text}</p>

        <div className="mt-10 flex items-center gap-4 rounded-[1.25rem] bg-surface p-5 shadow-card ring-1 ring-line sm:p-6">
          <span className={cn("grid size-14 shrink-0 place-items-center rounded-2xl", tones.panel)}>
            <PageIcon aria-hidden="true" size={28} weight="duotone" className={tones.icon} />
          </span>
          <p className="text-[15px] font-medium text-ink-2">{status}</p>
        </div>
      </div>
    </div>
  );
}
