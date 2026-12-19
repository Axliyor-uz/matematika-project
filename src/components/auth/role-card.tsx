import Link from "next/link";
import type { Icon } from "@phosphor-icons/react";
import { ArrowRightIcon, ChalkboardTeacherIcon, LockSimpleIcon, StudentIcon, UsersThreeIcon } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/cn";
import type { Role } from "@/lib/roles";

const look: Record<Role, { icon: Icon; panel: string; tint: string; hover: string }> = {
  teacher: { icon: ChalkboardTeacherIcon, panel: "bg-brand-tint", tint: "text-brand", hover: "hover:ring-brand/45" },
  student: { icon: StudentIcon, panel: "bg-uni-soft", tint: "text-uni", hover: "hover:ring-uni/45" },
  parent: { icon: UsersThreeIcon, panel: "bg-gold-soft", tint: "text-gold-deep", hover: "hover:ring-gold-deep/45" },
};

/** One sign-up option: the whole card is the link. Without `href` the role is not open yet: the card is shown but cannot be chosen. */
export function RoleCard({
  role,
  href,
  title,
  text,
  cta,
  locked,
}: {
  role: Role;
  href?: string;
  title: string;
  text: string;
  cta: string;
  /** Shown instead of the call to action when there is no `href`. */
  locked?: string;
}) {
  const { icon: RoleIcon, panel, tint, hover } = look[role];
  const card = "group flex h-full flex-col overflow-hidden rounded-[1.25rem] bg-surface shadow-card ring-1 ring-line";

  if (!href) {
    return (
      <div aria-disabled="true" className={cn(card, "cursor-not-allowed select-none")}>
        <div className={cn("relative isolate grid h-36 place-items-center sm:h-40", panel)}>
          <span aria-hidden="true" className="bg-dots absolute inset-0 -z-10" />
          <span aria-hidden="true" className="grid size-20 place-items-center rounded-[1.25rem] bg-surface opacity-75 shadow-card ring-1 ring-line">
            <RoleIcon size={44} weight="duotone" className={cn(tint, "opacity-60")} />
          </span>
        </div>
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <h2 className="text-heading text-ink-2">{title}</h2>
          <p className="mt-1.5 text-body text-ink-3">{text}</p>
          <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[15px] font-semibold text-ink-3">
            <LockSimpleIcon aria-hidden="true" size={16} weight="bold" />
            {locked}
          </span>
        </div>
      </div>
    );
  }

  return (
    <Link
      href={href}
      className={cn(
        card,
        "transition-[box-shadow,translate] duration-300 ease-(--ease-out-quart) hover:-translate-y-1 hover:shadow-card-hover",
        "focus-visible:rounded-[1.25rem]",
        hover,
      )}
    >
      <div className={cn("relative isolate grid h-36 place-items-center sm:h-40", panel)}>
        <span aria-hidden="true" className="bg-dots absolute inset-0 -z-10" />
        <span
          aria-hidden="true"
          className="grid size-20 place-items-center rounded-[1.25rem] bg-surface shadow-card ring-1 ring-line transition-transform duration-500 ease-(--ease-spring) group-hover:-translate-y-1 group-hover:rotate-[-4deg]"
        >
          <RoleIcon size={44} weight="duotone" className={tint} />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h2 className="text-heading">{title}</h2>
        <p className="mt-1.5 text-body text-ink-2">{text}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[15px] font-semibold text-brand group-hover:text-brand-hover">
          {cta}
          <ArrowRightIcon
            size={15}
            weight="bold"
            className="transition-transform duration-300 ease-(--ease-spring) group-hover:translate-x-1"
          />
        </span>
      </div>
    </Link>
  );
}
