import type { Metadata } from "next";
import { teacherGlyphs } from "@/components/art/teacher-glyphs";
import { ResourceHero } from "@/components/teacher/resource-hero";
import { getDictionary } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.teacher.pages.boardGames.title };
}

/** Whiteboard games for the whole group. */
export default async function TeacherGamesPage() {
  const t = await getDictionary();
  const p = t.teacher.pages.boardGames;
  return (
    <ResourceHero
      tone="var(--color-mod-pink)"
      glyph={teacherGlyphs.boardGames}
      title={p.title}
      text={p.text}
    />
  );
}
