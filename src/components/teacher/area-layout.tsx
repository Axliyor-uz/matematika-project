import { previewAccount } from "@/components/account/preview-account";
import { gradeLabel } from "@/content/education";
import { gradeTopics } from "@/content/topics";
import { TeacherShell } from "@/components/teacher/shell";
import { SoonToaster } from "@/components/teacher/soon-toast";
import type { SchoolNav, SidebarGroup, SidebarItem } from "@/components/teacher/sidebar";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { getDictionary, getLocale } from "@/i18n/server";
import { topicMaterials } from "@/lessons";
import type { AreaRole } from "@/lib/roles";
import { routes, type AreaPage } from "@/lib/routes";

/**
 * Menu of a role area. Every link points to a page that exists. Teacher and
 * student share the sections and prep; only the resources differ.
 */
function sidebarGroups(t: Dictionary, locale: Locale, role: AreaRole): SidebarGroup[] {
  const n = t.teacher.nav;
  const s = t.teacher.sidebar;
  const titles: Record<AreaPage, string> = { ...n, games: n.boardGames };
  const page = (key: AreaPage, icon: SidebarItem["icon"] = key === "games" ? "boardGames" : key): SidebarItem => ({
    key,
    title: titles[key],
    href: routes.area(locale, role, key),
    icon,
  });

  return [
    {
      key: "home",
      items: [{ key: "dashboard", title: n.dashboard, href: routes.role(locale, role), icon: "dashboard", exact: true }],
    },
    { key: "sections", title: s.sections, items: [page("kindergarten"), page("school"), page("university")] },
    { key: "prep", title: s.prep, items: [page("imo"), page("sat"), page("certificate")] },
    {
      key: "resources",
      title: s.resources,
      items:
        role === "student"
          ? [page("library"), page("practice")]
          : [page("games"), page("library"), page("classes")],
    },
  ];
}

/** Names for the top bar's trail, keyed by the path under the area root: "school/1" → "1-sinf". */
function trailLabels(t: Dictionary, locale: Locale): Record<string, string> {
  const labels: Record<string, string> = {};
  for (const [g, chapters] of Object.entries(gradeTopics)) {
    labels[`school/${g}`] = gradeLabel(t.school.grade, Number(g));
    for (const lesson of (chapters ?? []).flatMap((c) => c.lessons))
      if (lesson.slug) labels[`school/${g}/${lesson.slug}`] = (lesson.subtitle ?? lesson.title)[locale];
  }
  return labels;
}

/** Inside a grade the sidebar shows only that grade: back to School, the grade, its topics and the open topic's materials. */
function schoolNav(t: Dictionary, locale: Locale, role: AreaRole): SchoolNav {
  const grades: SchoolNav["grades"] = {};
  for (const [g, chapters] of Object.entries(gradeTopics)) {
    const grade = Number(g);
    let no = 0;
    grades[g] = {
      label: gradeLabel(t.school.grade, grade),
      href: routes.areaSchool(locale, role, grade),
      chapters: (chapters ?? []).map((chapter) => ({
        title: chapter.title[locale],
        topics: chapter.lessons.map((lesson, li) => {
          if (!lesson.kind) no++;
          const m = topicMaterials(grade, lesson.slug);
          const open = m.book || m.video || m.workbook || m.games;
          const href = lesson.slug ? routes.areaSchool(locale, role, grade, lesson.slug) : "";
          return {
            key: lesson.slug ?? `${chapter.title.en}-${li}`,
            title: (lesson.subtitle ?? lesson.title)[locale],
            number: lesson.kind ? undefined : no,
            href: open ? href : undefined,
            pages: (["book", "video", "workbook", "games"] as const)
              .filter((k) => m[k])
              .map((k) => ({
                key: k,
                title: k === "games" ? t.play.title : t.school[k],
                href: `${href}/${k}`,
              })),
          };
        }),
      })),
    };
  }
  return { root: { title: t.teacher.nav.school, href: routes.areaSchool(locale, role) }, grades };
}

/** A role area's frame (fixed sidebar + mini top bar), not the site header. */
export async function AreaLayout({ role, children }: { role: AreaRole; children: React.ReactNode }) {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  const student = role === "student";
  return (
    <TeacherShell
      groups={sidebarGroups(t, locale, role)}
      school={schoolNav(t, locale, role)}
      trail={{
        base: routes.role(locale, role),
        labels: trailLabels(t, locale),
        pages: {
          book: t.school.book,
          video: t.school.video,
          workbook: t.school.workbook,
          games: t.play.title,
        },
      }}
      labels={{
        title: student ? t.student.eyebrow : t.teacher.eyebrow,
        label: student ? t.student.sidebar.label : t.teacher.sidebar.label,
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
      account={previewAccount(t, locale, role)}
    >
      {children}
      {/* One "coming soon" notice for the whole area (see showSoon). */}
      <SoonToaster title={t.teacher.topic.soonTitle} text={t.teacher.topic.soonText} sidebar />
    </TeacherShell>
  );
}
