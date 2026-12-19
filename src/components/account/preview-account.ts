import type { NavAccount } from "@/components/layout/nav/types";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import type { Role } from "@/lib/roles";
import { routes } from "@/lib/routes";

/**
 * The account shown in a role area until real sign-in exists: the default
 * name and the role. Replace this with the session's user when accounts land.
 */
export function previewAccount(t: Dictionary, locale: Locale, role: Role): NavAccount {
  return {
    name: t.account.defaultName,
    role: t.auth.signup.roles[role].title,
    profile: { key: "profile", title: t.account.profile.title, href: routes.profile(locale, role) },
    settings: { key: "settings", title: t.account.settings.title, href: routes.settings(locale, role) },
  };
}
