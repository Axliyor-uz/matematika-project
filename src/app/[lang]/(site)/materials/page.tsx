import type { Metadata } from "next";
import { getDictionary, getLocale } from "@/i18n/server";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { PageHero } from "@/components/catalog/page-hero";
import { LevelCards } from "@/components/home/levels-section";
import { mathFont } from "@/components/home/math";
import { Container } from "@/components/home/primitives";
import { routes } from "@/lib/routes";

const materials = (t: Dictionary) => t.home.modules.items.find((m) => m.key === "materials")!;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: materials(t).title };
}

/** Learning materials: pick a level (kindergarten, school, university) to open its lessons. */
export default async function MaterialsPage() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  const m = materials(t);

  return (
    // mathFont: formulas inside the level drawings use `font-math`.
    <div className={mathFont.variable}>
      <PageHero
        crumbs={[{ label: t.nav.home, href: routes.home(locale) }, { label: m.title }]}
        crumbsLabel={t.nav.breadcrumb}
        eyebrow={t.home.levels.eyebrow}
        title={m.title}
        text={m.text}
      />

      <Container className="py-12 sm:py-14 lg:py-16">
        <h2 className="text-[1.5rem] leading-tight font-semibold tracking-[-0.02em] text-ink">{t.home.choose}</h2>
        <LevelCards t={t} locale={locale} className="mt-6" />
      </Container>
    </div>
  );
}
