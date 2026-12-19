import type { Metadata } from "next";
import { gradeLabel, grades } from "@/content/education";
import { getDictionary, getLocale } from "@/i18n/server";
import { LevelPage } from "@/components/catalog/level-page";
import { GradeCard } from "@/components/catalog/grade-card";
import { gradeTopics } from "@/content/topics";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.levels.school.title };
}

export default async function SchoolPage() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);

  return (
    <LevelPage title={t.levels.school.title} back={{ href: `/${locale}`, label: t.nav.home }}>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {grades.map((g) => (
          <GradeCard
            key={g}
            grade={g}
            label={gradeLabel(t.school.grade, g)}
            href={gradeTopics[g] ? `/${locale}/school/${g}` : undefined}
            labels={{ open: t.school.open, soon: t.school.soon }}
            // 11 cards on a 2-column phone grid: the last one spans the full row.
            wide={g === grades.length}
          />
        ))}
      </ul>
    </LevelPage>
  );
}
