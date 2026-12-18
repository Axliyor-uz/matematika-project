import { gradeLabel, grades, levels } from "@/content/education";
import { gradeTopics } from "@/content/topics";
import { getDictionary, getLocale } from "@/i18n/server";
import { hasTopic } from "@/lessons";
import { boardDictionaries } from "@/smartboard/i18n";
import { MainNav } from "./nav/main-nav";
import { gradeGroups } from "./nav/grade-groups";
import type { NavData, SearchItem } from "./nav/types";

/**
 * Site header. Builds the menu and search data from real content on the
 * server (grades with lessons, topics with pages) and hands it to the client
 * navigation, so nothing in the menus points to a page that does not exist.
 */
export async function SiteHeader() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  const base = `/${locale}`;
  const fill = (template: string, n: number) => template.replace("{n}", String(n));

  const groups = gradeGroups(t, locale);

  // Search index: levels, grades and every topic that has a page.
  const items: SearchItem[] = [
    ...levels.map((level) => ({
      id: `level-${level}`,
      group: "levels" as const,
      title: t.levels[level].title,
      meta: t.levels[level].meta,
      href: `${base}/${level}`,
      keywords: `${t.nav[level]} ${t.levels[level].description}`.toLowerCase(),
      suggested: true,
    })),
    {
      id: "smart-board",
      group: "levels" as const,
      title: boardDictionaries[locale].title,
      meta: boardDictionaries[locale].tagline,
      href: `${base}/board`,
      keywords: "board whiteboard doska доска tahta graph grafik график 3d",
      suggested: true,
    },
    ...grades.map((n) => {
      const chapters = gradeTopics[n];
      const count = chapters?.reduce((sum, c) => sum + c.lessons.filter((l) => hasTopic(n, l.slug)).length, 0) ?? 0;
      return {
        id: `grade-${n}`,
        group: "grades" as const,
        title: gradeLabel(t.school.grade, n),
        meta: count ? fill(t.school.topics, count) : t.nav.soon,
        href: chapters ? `${base}/school/${n}` : `${base}/school`,
        keywords: `${t.nav.school} ${n}`.toLowerCase(),
        suggested: count > 0,
      };
    }),
    ...Object.entries(gradeTopics).flatMap(([g, chapters]) => {
      const n = Number(g);
      return (chapters ?? []).flatMap((chapter) =>
        chapter.lessons
          .filter((l) => hasTopic(n, l.slug))
          .map((l) => ({
            id: `topic-${n}-${l.slug}`,
            group: "topics" as const,
            title: (l.subtitle ?? l.title)[locale],
            meta: `${gradeLabel(t.school.grade, n)} · ${chapter.title[locale]}`,
            href: `${base}/school/${n}/${l.slug}`,
            keywords: `${l.title[locale]} ${chapter.title[locale]}`.toLowerCase(),
          })),
      );
    }),
  ];

  const olympiadHref = `${base}#olympiad`;

  const data: NavData = {
    locale,
    siteName: t.site.name,
    homeHref: base,
    closeLabel: t.lesson.close,
    labels: { ...t.nav, a11y: t.a11y },
    kindergarten: { href: `${base}/kindergarten` },
    school: {
      groups,
      available: t.menu.school.available,
      all: { key: "all", title: t.menu.school.all, href: `${base}/school` },
    },
    university: {
      intro: t.menu.university.intro,
      status: t.menu.university.status,
      items: (["analysis", "algebra", "probability"] as const).map((key) => ({
        key,
        ...t.menu.university.subjects[key],
        href: `${base}/university`,
        soon: true,
      })),
      all: { key: "all", title: t.menu.university.all, href: `${base}/university` },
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
    search: { ...t.search, items },
  };

  return <MainNav data={data} />;
}
