import type { Metadata } from "next";
import { DiceFiveIcon, FunctionIcon, GridFourIcon } from "@phosphor-icons/react/ssr";
import { getDictionary, getLocale } from "@/i18n/server";
import { UniversityArt } from "@/components/art/university-art";
import { PageHero } from "@/components/catalog/page-hero";
import { Container, SoonTag } from "@/components/home/primitives";
import { routes } from "@/lib/routes";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.home.levels.items.university.title };
}

const courses = [
  { key: "analysis", icon: FunctionIcon, tone: "bg-brand-tint text-brand" },
  { key: "algebra", icon: GridFourIcon, tone: "bg-art-sky-soft text-art-sky" },
  { key: "probability", icon: DiceFiveIcon, tone: "bg-art-sun-soft text-gold-ink" },
] as const;

/** University: the core bachelor courses, each marked until its lessons exist. */
export default async function UniversityPage() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  const uni = t.home.levels.items.university;

  return (
    <>
      <PageHero
        crumbs={[{ label: t.nav.home, href: routes.home(locale) }, { label: uni.title }]}
        crumbsLabel={t.nav.breadcrumb}
        eyebrow={t.levels.university.meta}
        title={uni.title}
        text={uni.text}
        art={<UniversityArt />}
      />

      <Container className="py-12 sm:py-14 lg:py-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-[1.5rem] leading-tight font-semibold tracking-[-0.02em] text-ink">{t.uni.courses}</h2>
          <p className="text-sm font-medium text-ink-3">{t.menu.university.status}</p>
        </div>

        <ul className="mt-6 grid gap-4 md:grid-cols-3 lg:gap-5">
          {courses.map(({ key, icon: Icon, tone }, i) => {
            const course = t.menu.university.subjects[key];
            return (
              <li
                key={key}
                className="flex animate-rise flex-col rounded-[1.5rem] bg-surface p-6 shadow-card ring-1 ring-line motion-reduce:animate-none"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <div className="flex items-start justify-between gap-4">
                  <span className={`grid size-12 place-items-center rounded-2xl ${tone}`}>
                    <Icon aria-hidden="true" size={24} weight="duotone" />
                  </span>
                  <SoonTag>{t.nav.soon}</SoonTag>
                </div>
                <h3 className="mt-6 text-[1.25rem] leading-snug font-semibold tracking-[-0.015em] text-ink">{course.title}</h3>
                <p className="mt-1.5 text-body text-pretty text-ink-2">{course.text}</p>
              </li>
            );
          })}
        </ul>
      </Container>
    </>
  );
}
