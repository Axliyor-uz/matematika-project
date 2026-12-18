import type { Dictionary } from "@/i18n/dictionaries/uz";
import type { Locale } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/server";
import { routes } from "@/lib/routes";
import { MainNav } from "./nav/main-nav";
import { gradeGroups } from "./nav/grade-groups";
import type { NavAccount, NavData, NavLink, NavMenus } from "./nav/types";

/**
 * Site header, in two flavours:
 * - "public": the landing pages — About · News · Contact;
 * - "learning": the catalogue and signed-in pages — School · University · Olympiad.
 * Pass `account` to show the profile menu instead of Sign in / Sign up.
 * Menu data is built here from real content, so no link points to a page
 * that does not exist.
 */
export async function SiteHeader({
  variant = "learning",
  account,
}: {
  variant?: "public" | "learning";
  account?: NavAccount;
}) {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);

  const data: NavData = {
    locale,
    institute: t.site.institute,
    instituteFull: t.site.instituteFull,
    homeHref: routes.home(locale),
    labels: t.nav,
    ...(variant === "public" ? { links: publicLinks(t, locale) } : { menus: learningMenus(t, locale) }),
    account,
  };

  return <MainNav data={data} />;
}

function publicLinks(t: Dictionary, locale: Locale): NavLink[] {
  return [
    { key: "about", title: t.nav.about, href: routes.about(locale) },
    { key: "news", title: t.nav.news, href: routes.news(locale) },
    { key: "contact", title: t.nav.contact, href: routes.contact(locale) },
  ];
}

function learningMenus(t: Dictionary, locale: Locale): NavMenus {
  const olympiadHref = `${routes.home(locale)}#olympiad`;
  return {
    school: {
      groups: gradeGroups(t, locale),
      available: t.menu.school.available,
      all: { key: "all", title: t.menu.school.all, href: routes.school(locale) },
    },
    university: {
      intro: t.menu.university.intro,
      status: t.menu.university.status,
      items: (["analysis", "algebra", "probability"] as const).map((key) => ({
        key,
        ...t.menu.university.subjects[key],
        href: routes.university(locale),
        soon: true,
      })),
      all: { key: "all", title: t.menu.university.all, href: routes.university(locale) },
    },
    olympiad: {
      title: t.menu.olympiad.title,
      text: t.menu.olympiad.text,
      status: t.home.olympiad.status,
      items: (["prep", "practice", "archive", "contests"] as const).map((key) => ({
        key,
        ...t.menu.olympiad.items[key],
        href: olympiadHref,
        soon: true,
      })),
      about: { key: "about", title: t.menu.olympiad.about, href: olympiadHref },
    },
  };
}
