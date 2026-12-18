import { bandOf, gradeLabel, grades, type Band } from "@/content/education";
import { gradeTopics } from "@/content/topics";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import type { NavGradeGroup } from "./types";

const bands: Band[] = ["primary", "lower", "upper"];

/**
 * Grades 1–11 grouped by stage (1–4, 5–9, 10–11). A grade with lessons links
 * to its page; one without opens the catalogue, which marks it "coming soon".
 */
export function gradeGroups(t: Dictionary, locale: Locale): NavGradeGroup[] {
  const base = `/${locale}`;
  return bands.map((band) => ({
    band,
    ...t.menu.school.groups[band],
    grades: grades
      .filter((n) => bandOf(n) === band)
      .map((n) => {
        const available = !!gradeTopics[n];
        return {
          n,
          label: gradeLabel(t.school.grade, n),
          href: available ? `${base}/school/${n}` : `${base}/school`,
          available,
        };
      }),
  }));
}
