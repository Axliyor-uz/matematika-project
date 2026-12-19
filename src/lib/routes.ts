import type { Locale } from "@/i18n/config";
import type { Role } from "./roles";

/** App URLs in one place, so links and pages cannot drift apart. */
export const routes = {
  home: (locale: Locale) => `/${locale}`,
  about: (locale: Locale) => `/${locale}/about`,
  news: (locale: Locale) => `/${locale}/news`,
  contact: (locale: Locale) => `/${locale}/contact`,
  school: (locale: Locale) => `/${locale}/school`,
  university: (locale: Locale) => `/${locale}/university`,
  login: (locale: Locale) => `/${locale}/login`,
  signup: (locale: Locale) => `/${locale}/signup`,
  role: (locale: Locale, role: Role) => `/${locale}/${role}`,
  profile: (locale: Locale, role: Role) => `/${locale}/${role}/profile`,
  settings: (locale: Locale, role: Role) => `/${locale}/${role}/settings`,
};
