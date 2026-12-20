import type { Metadata } from "next";
import { teacherGlyphs } from "@/components/art/teacher-glyphs";
import { Practice } from "@/components/student/practice";
import { ResourceHero } from "@/components/teacher/resource-hero";
import { getDictionary } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.student.practice.title };
}

/** Misollar yechish: generated problems by topic and level, ten per round. */
export default async function StudentPracticePage() {
  const t = await getDictionary();
  const p = t.student.practice;
  return (
    <div className="space-y-8">
      <ResourceHero tone="var(--color-mod-indigo)" glyph={teacherGlyphs.practice} title={p.title} text={p.text} />
      <Practice labels={p} />
    </div>
  );
}
