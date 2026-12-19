import type { Metadata } from "next";
import { teacherGlyphs } from "@/components/art/teacher-glyphs";
import { ToneCard } from "@/components/catalog/tone-card";
import { ResourceHero } from "@/components/teacher/resource-hero";
import { getDictionary } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.teacher.pages.library.title };
}

const shelves = [
  { key: "literature", tone: "var(--color-mod-blue)" },
  { key: "textbooks", tone: "var(--color-mod-green)" },
  { key: "guides", tone: "var(--color-mod-gold)" },
  { key: "articles", tone: "var(--color-mod-violet)" },
] as const;

/** The library's four shelves; pressing one says it is coming soon. */
export default async function TeacherLibraryPage() {
  const t = await getDictionary();
  const p = t.teacher.pages.library;
  return (
    <div className="space-y-8">
      <ResourceHero
        tone="var(--color-mod-sky)"
        glyph={teacherGlyphs.library}
        title={p.title}
        text={p.text}
      />
      <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
        {shelves.map((shelf, i) => (
          <ToneCard
            key={shelf.key}
            tone={shelf.tone}
            glyph={teacherGlyphs[shelf.key]}
            title={p.shelves[shelf.key]}
            soon={p.shelves[shelf.key]}
            heading="h2"
            delay={80 + i * 60}
          />
        ))}
      </ul>
    </div>
  );
}
