import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import { gradeLabel } from "@/content/education";
import { gradeTopics } from "@/content/topics";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { hasTopic } from "@/lessons";
import { Container, PrimaryButton } from "./primitives";

/** First topic with content in every grade that has one — real entry points, not promises. */
function firstTopics(locale: Locale) {
  return Object.entries(gradeTopics).flatMap(([g, chapters]) => {
    const grade = Number(g);
    for (const chapter of chapters ?? []) {
      for (const lesson of chapter.lessons) {
        if (hasTopic(grade, lesson.slug)) {
          return [
            {
              grade,
              chapter: chapter.title[locale],
              title: (lesson.subtitle ?? lesson.title)[locale],
              href: `/${locale}/school/${grade}/${lesson.slug}`,
            },
          ];
        }
      }
    }
    return [];
  });
}

export function StartSection({ t, locale }: { t: Dictionary; locale: Locale }) {
  const s = t.home.start;
  const topics = firstTopics(locale);

  return (
    <section aria-labelledby="start-title" className="pb-20 lg:pb-28">
      <Container>
        <div className="grid grid-cols-1 gap-10 rounded-[1.75rem] bg-brand-tint p-6 ring-1 ring-brand/10 sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16 lg:p-14">
          <div>
            <h2 id="start-title" className="text-title text-balance text-brand-ink">
              {s.title}
            </h2>
            <p className="mt-4 max-w-md text-lead text-pretty text-ink-2">{s.text}</p>
            <PrimaryButton href={`/${locale}/school`} className="mt-8">
              {s.all}
            </PrimaryButton>
          </div>

          <ul className="grid min-w-0 grid-cols-1 gap-2">
            {topics.map((topic) => (
              <li key={topic.grade}>
                <Link
                  href={topic.href}
                  className="group flex items-center gap-4 rounded-2xl bg-surface p-3 pr-5 shadow-card ring-1 ring-line transition-[box-shadow,translate] duration-300 ease-(--ease-out-quart) hover:-translate-y-0.5 hover:shadow-card-hover"
                >
                  <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-brand-soft text-2xl font-semibold tracking-[-0.04em] text-brand-ink tabular-nums">
                    {topic.grade}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-medium text-ink-3">
                      {gradeLabel(t.school.grade, topic.grade)} · {topic.chapter}
                    </span>
                    <span className="mt-0.5 block truncate text-[15px] font-semibold text-ink sm:text-base">{topic.title}</span>
                  </span>
                  <ArrowRightIcon
                    size={18}
                    weight="bold"
                    className="shrink-0 text-brand transition-transform duration-300 ease-(--ease-spring) group-hover:translate-x-0.5"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
