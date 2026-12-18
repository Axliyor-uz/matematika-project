import type { Band } from "@/content/education";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";

/** One grade in the School menu. `available`: it has lessons (otherwise it opens the catalogue). */
export type NavGrade = { n: number; label: string; href: string; available: boolean };

export type NavGradeGroup = { band: Band; title: string; range: string; text: string; grades: NavGrade[] };

export type NavLink = { key: string; title: string; text?: string; href: string; soon?: boolean };

export type SearchItem = {
  id: string;
  group: "levels" | "grades" | "topics";
  title: string;
  meta: string;
  href: string;
  /** Extra words to match on (chapter, grade), already lower-cased. */
  keywords: string;
  /** Listed before anything is typed. */
  suggested?: boolean;
};

/** Everything the client navigation needs, prepared on the server for one locale. */
export type NavData = {
  locale: Locale;
  siteName: string;
  homeHref: string;
  /** Generic "Close" (dialogs). */
  closeLabel: string;
  labels: Dictionary["nav"] & { a11y: Dictionary["a11y"] };
  kindergarten: { href: string };
  school: { groups: NavGradeGroup[]; available: string; all: NavLink };
  university: { intro: string; status: string; items: NavLink[]; all: NavLink };
  olympiad: { title: string; text: string; status: string; items: NavLink[]; about: NavLink };
  search: Dictionary["search"] & { items: SearchItem[] };
};

/** Top-level sections with a dropdown panel. */
export type MenuKey = "school" | "university" | "olympiad";
