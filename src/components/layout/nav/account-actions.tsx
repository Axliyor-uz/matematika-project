import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { pill } from "@/lib/pill";
import { routes } from "@/lib/routes";

/** Sign in / Sign up: a pair of pills in the desktop header, two equal buttons in the mobile sheet. */
export function AccountActions({
  labels,
  locale,
  layout = "row",
  onNavigate,
}: {
  labels: { signIn: string; register: string };
  locale: Locale;
  layout?: "row" | "stack";
  onNavigate?: () => void;
}) {
  const stack = layout === "stack";
  return (
    <div className={cn(stack ? "grid grid-cols-2 gap-2.5" : "flex items-center gap-2.5")}>
      <Link
        href={routes.login(locale)}
        onClick={onNavigate}
        className={cn(pill.base, stack ? pill.lg : pill.md, pill.secondary, stack && "w-full")}
      >
        {labels.signIn}
      </Link>
      <Link
        href={routes.signup(locale)}
        onClick={onNavigate}
        className={cn(pill.base, stack ? pill.lg : pill.md, pill.primary, stack ? "w-full" : "hidden xl:inline-flex")}
      >
        {labels.register}
      </Link>
    </div>
  );
}
