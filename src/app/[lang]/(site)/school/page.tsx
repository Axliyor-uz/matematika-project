import type { Metadata } from "next";
import { gradeTopics } from "@/content/topics";
import { getDictionary, getLocale } from "@/i18n/server";
import { SchoolArt } from "@/components/art/school-art";
import { bandStyles } from "@/components/catalog/band-styles";
import { GradeTile } from "@/components/catalog/grade-tile";
import { PageHero } from "@/components/catalog/page-hero";
import { Container } from "@/components/home/primitives";
import { gradeGroups } from "@/components/layout/nav/grade-groups";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/routes";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.levels.school.title };
}

const fill = (template: string, n: number) => template.replace("{n}", String(n));
const topicCount = (grade: number) => (gradeTopics[grade] ?? []).reduce((n, c) => n + c.lessons.length, 0);

/** School: grades 1–11 grouped by stage, as horizontal tiles. */
export default async function SchoolPage() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  const groups = gradeGroups(t, locale);

  return (
    <>
      <PageHero
        crumbs={[{ label: t.nav.home, href: routes.home(locale) }, { label: t.levels.school.title }]}
        crumbsLabel={t.nav.breadcrumb}
        eyebrow={t.levels.school.meta}
        title={t.school.heroTitle}
        text={t.school.heroText}
        art={<SchoolArt />}
      />

      <Container className="space-y-12 py-14 sm:py-16 lg:space-y-16 lg:py-20">
        {groups.map((group, gi) => (
          <section
            key={group.band}
            aria-labelledby={`band-${group.band}`}
            className="grid gap-5 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12"
          >
            <header>
              <p className="flex items-center gap-2 text-sm font-semibold text-ink-3">
                <span aria-hidden="true" className={cn("h-[3px] w-5 rounded-full", bandStyles[group.band].bar)} />
                {group.range}
              </p>
              <h2 id={`band-${group.band}`} className="mt-2 text-[1.5rem] leading-tight font-semibold tracking-[-0.02em] text-ink">
                {group.title}
              </h2>
              <p className="mt-1.5 max-w-xs text-[15px] text-pretty text-ink-2">{group.text}</p>
            </header>

            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(13.5rem,1fr))]">
              {group.grades.map((grade, i) => (
                <GradeTile
                  key={grade.n}
                  n={grade.n}
                  label={grade.label}
                  band={group.band}
                  meta={grade.available ? fill(t.school.topics, topicCount(grade.n)) : t.school.soon}
                  href={grade.available ? grade.href : undefined}
                  delay={gi * 80 + i * 40}
                />
              ))}
            </ul>
          </section>
        ))}
      </Container>
    </>
  );
}
