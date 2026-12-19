import type { Metadata } from "next";
import { teacherGlyphs } from "@/components/art/teacher-glyphs";
import { ResourceHero } from "@/components/teacher/resource-hero";
import { getDictionary } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.teacher.classes.title };
}

/** My classes. */
export default async function TeacherClassesPage() {
  const t = await getDictionary();
  const c = t.teacher.classes;
  return (
    <ResourceHero
      tone="var(--color-mod-indigo)"
      glyph={teacherGlyphs.classes}
      title={c.title}
      text={c.text}
    />
  );
}
