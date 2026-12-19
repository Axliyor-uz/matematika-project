import type { Band } from "@/content/education";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";

/** One grade in the School menu. `available`: it has lessons (otherwise it opens the catalogue). */
export type NavGrade = { n: number; label: string; href: string; available: boolean };

export type NavGradeGroup = { band: Band; title: string; range: string; text: string; grades: NavGrade[] };

export type NavLink = { key: string; title: string; text?: string; href: string; soon?: boolean };

/** The learning sections, each with a dropdown panel. */
export type NavMenus = {
  school: { groups: NavGradeGroup[]; available: string; all: NavLink };
  university: { intro: string; status: string; items: NavLink[]; all: NavLink };
  olympiad: { title: string; text: string; status: string; items: NavLink[]; about: NavLink };
};

/** The signed-in person, shown as the profile menu. */
export type NavAccount = {
  name: string;
  role: string;
  profile: NavLink;
  settings: NavLink;
};

/** Everything the client navigation needs, prepared on the server. */
export type NavData = {
  locale: Locale;
  /** The institute's name in two lines, and in one (for labels). */
  institute: string[];
  instituteFull: string;
  homeHref: string;
  labels: Dictionary["nav"];
  /** Learning menus (catalogue and signed-in pages). */
  menus?: NavMenus;
  /** Plain top-level links (public pages). */
  links?: NavLink[];
  /** Present when signed in: a profile menu replaces Sign in / Sign up. */
  account?: NavAccount;
};

/** Top-level sections with a dropdown panel. */
export type MenuKey = keyof NavMenus;

/** Anything in the header that can be open: a section panel or the profile menu. */
export type OpenKey = MenuKey | "account";
