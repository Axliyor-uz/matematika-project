import { previewAccount } from "@/components/account/preview-account";
import { gradeLabel } from "@/content/education";
import { gradeTopics } from "@/content/topics";
import { TeacherShell } from "@/components/teacher/shell";
import { SoonToaster } from "@/components/teacher/soon-toast";
import type { SidebarGroup } from "@/components/teacher/sidebar";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { getDictionary, getLocale } from "@/i18n/server";
import { routes } from "@/lib/routes";

/** Every link points to a page that exists. */
function sidebarGroups(t: Dictionary, locale: Locale): SidebarGroup[] {
  const n = t.teacher.nav;
  const s = t.teacher.sidebar;
  return [
    {
      key: "home",
      items: [
        {
          key: "dashboard",
          title: n.dashboard,
          href: routes.role(locale, "teacher"),
          icon: "dashboard",
          exact: true,
        },
      ],
    },
    {
      key: "sections",
      title: s.sections,
      items: [
        {
          key: "kindergarten",
          title: n.kindergarten,
          href: routes.teacher(locale, "kindergarten"),
          icon: "kindergarten",
        },
        {
          key: "school",
          title: n.school,
          href: routes.teacher(locale, "school"),
          icon: "school",
        },
        {
          key: "university",
          title: n.university,
          href: routes.teacher(locale, "university"),
          icon: "university",
        },
      ],
    },
    {
      key: "prep",
      title: s.prep,
      items: [
        {
          key: "imo",
          title: n.imo,
          href: routes.teacher(locale, "imo"),
          icon: "imo",
        },
        {
          key: "sat",
          title: n.sat,
          href: routes.teacher(locale, "sat"),
          icon: "sat",
        },
        {
          key: "certificate",
          title: n.certificate,
          href: routes.teacher(locale, "certificate"),
          icon: "certificate",
        },
      ],
    },
    {
      key: "resources",
      title: s.resources,
      items: [
        {
          key: "games",
          title: n.boardGames,
          href: routes.teacher(locale, "games"),
          icon: "boardGames",
        },
        {
          key: "library",
          title: n.library,
          href: routes.teacher(locale, "library"),
          icon: "library",
        },
        {
          key: "classes",
          title: n.classes,
          href: routes.teacher(locale, "classes"),
          icon: "classes",
        },
      ],
    },
  ];
}

/** Names for the top bar's trail, keyed by the path under /teacher: "school/1" → "1-sinf". */
function trailLabels(t: Dictionary, locale: Locale): Record<string, string> {
  const labels: Record<string, string> = {};
  for (const [g, chapters] of Object.entries(gradeTopics)) {
    labels[`school/${g}`] = gradeLabel(t.school.grade, Number(g));
    for (const lesson of (chapters ?? []).flatMap((c) => c.lessons))
      if (lesson.slug) labels[`school/${g}/${lesson.slug}`] = (lesson.subtitle ?? lesson.title)[locale];
  }
  return labels;
}

/** Teacher area: its own frame (fixed sidebar + mini top bar), not the site header. */
export default async function TeacherLayout({
  children,
}: LayoutProps<"/[lang]/teacher">) {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  return (
    <TeacherShell
      groups={sidebarGroups(t, locale)}
      trail={{
        base: routes.role(locale, "teacher"),
        labels: trailLabels(t, locale),
        pages: {
          book: t.school.book,
          video: t.school.video,
          workbook: t.school.workbook,
          games: t.play.title,
        },
      }}
      labels={{
        title: t.teacher.eyebrow,
        label: t.teacher.sidebar.label,
        collapse: t.teacher.sidebar.collapse,
        expand: t.teacher.sidebar.expand,
        menu: t.nav.menu,
        closeMenu: t.nav.closeMenu,
        account: t.nav.account,
        breadcrumb: t.nav.breadcrumb,
      }}
      theme={t.nav.theme}
      institute={t.site.institute}
      homeHref={routes.home(locale)}
      account={previewAccount(t, locale, "teacher")}
    >
      {children}
      {/* One "coming soon" notice for the whole teacher area (see showSoon). */}
      <SoonToaster
        title={t.teacher.topic.soonTitle}
        text={t.teacher.topic.soonText}
      />
    </TeacherShell>
  );
}
