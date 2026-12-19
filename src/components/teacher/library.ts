import { bandOf, type Band } from "@/content/education";
import { gradeTopics, gradesWithTopics } from "@/content/topics";
import { workbookFor } from "@/content/workbook";
import { gamesFor } from "@/games";
import type { Locale } from "@/i18n/config";
import { hasTopic, topicMaterials } from "@/lessons";

/** The teacher's two material pages: the library (textbooks + workbooks) and board games. */
export type MaterialKind = "library" | "games";

export type LibraryTopic = {
  slug: string;
  title: string;
  page: number;
  materials: { book: boolean; workbook: boolean; games: boolean };
  /** Workbook exercises and games in this topic (0 when it has none). */
  exercises: number;
  games: number;
};

export type LibraryGrade = {
  grade: number;
  band: Band;
  /** Topics in the grade's textbook, ready or not. */
  total: number;
  chapters: { title: string; topics: LibraryTopic[] }[];
};

/** Every grade with content: its chapters and the topics that open. Counts come from the content itself. */
export function teacherLibrary(locale: Locale): LibraryGrade[] {
  return gradesWithTopics.map((grade) => {
    const chapters = gradeTopics[grade] ?? [];
    return {
      grade,
      band: bandOf(grade),
      total: chapters.reduce((n, c) => n + c.lessons.length, 0),
      chapters: chapters
        .map((chapter) => ({
          title: chapter.title[locale],
          topics: chapter.lessons
            .filter((lesson) => hasTopic(grade, lesson.slug))
            .map((lesson) => {
              const slug = lesson.slug!;
              const materials = topicMaterials(grade, slug);
              return {
                slug,
                title: (lesson.subtitle ?? lesson.title)[locale],
                page: lesson.page,
                materials,
                exercises: materials.workbook ? (workbookFor(grade, slug)?.length ?? 0) : 0,
                games: materials.games ? gamesFor(grade, slug).length : 0,
              };
            }),
        }))
        .filter((chapter) => chapter.topics.length > 0),
    };
  });
}

export const topicsOf = (g: LibraryGrade) => g.chapters.flatMap((c) => c.topics);

/** Totals across the whole library, for the dashboard. */
export function libraryTotals(library: LibraryGrade[]) {
  const topics = library.flatMap(topicsOf);
  return {
    grades: library.length,
    topics: topics.length,
    lessons: topics.filter((t) => t.materials.book).length,
    exercises: topics.reduce((n, t) => n + t.exercises, 0),
    games: topics.reduce((n, t) => n + t.games, 0),
  };
}

/** Does a topic belong on this page? */
export const hasKind = (topic: LibraryTopic, kind: MaterialKind) =>
  kind === "library" ? topic.materials.book || topic.materials.workbook : topic.materials.games;
