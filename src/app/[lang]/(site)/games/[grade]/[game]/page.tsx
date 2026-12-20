import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import { gradeLabel } from "@/content/education";
import { findTopic, gradeTopics } from "@/content/topics";
import { getDictionary, getLocale } from "@/i18n/server";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { PageHero, PageSkeleton } from "@/components/catalog/page-hero";
import { Container } from "@/components/home/primitives";
import { findCatalogGame, gameCatalog } from "@/games/catalog";
import { routes } from "@/lib/routes";

type Props = PageProps<"/[lang]/games/[grade]/[game]">;

export async function generateStaticParams() {
  return gameCatalog().flatMap(({ grade, games }) => games.map((g) => ({ grade: String(grade), game: g.name })));
}

async function readGame(params: Props["params"]) {
  const { grade: g, game: name } = await params;
  const grade = Number(g);
  const game = findCatalogGame(grade, name);
  if (!game) notFound();
  return { grade, game };
}

const gamification = (t: Dictionary) => t.home.modules.items.find((m) => m.key === "gamification")!;
const fill = (template: string, n: number | string) => template.replace("{n}", String(n));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [t, { game }] = await Promise.all([getDictionary(), readGame(params)]);
  return { title: `${t.play.games[game.name].title} · ${gamification(t).title}` };
}

/** One game: pick the topic to play it on. */
export default function GameTopicsPage({ params }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Props["params"] }) {
  const [t, locale, { grade, game }] = await Promise.all([getDictionary(), getLocale(), readGame(params)]);
  const name = t.play.games[game.name];

  return (
    <>
      <PageHero
        crumbs={[
          { label: t.nav.home, href: routes.home(locale) },
          { label: gamification(t).title, href: routes.games(locale) },
          { label: name.title },
        ]}
        crumbsLabel={t.nav.breadcrumb}
        eyebrow={gradeLabel(t.school.grade, grade)}
        title={name.title}
        text={name.text}
      >
        <p className="inline-flex rounded-full bg-surface/80 px-3.5 py-1.5 text-sm font-semibold text-ink-2 ring-1 ring-line">
          {fill(t.school.topics, game.topics.length)}
        </p>
      </PageHero>

      <Container className="py-12 sm:py-14 lg:py-16">
        <h2 className="text-[1.5rem] leading-tight font-semibold tracking-[-0.02em] text-ink">{t.play.chooseTopic}</h2>
        <p className="mt-1.5 text-[15px] text-pretty text-ink-2">{t.play.chooseText}</p>

        <ol className="mt-6 divide-y divide-line overflow-hidden rounded-[1.5rem] bg-surface shadow-card ring-1 ring-line">
          {game.topics.map((slug, i) => {
            const topic = findTopic(grade, slug)!;
            const chapter = gradeTopics[grade]?.find((c) => c.lessons.includes(topic));
            return (
              <li key={slug} className="animate-rise motion-reduce:animate-none" style={{ animationDelay: `${Math.min(i, 10) * 35}ms` }}>
                <Link
                  href={`${routes.school(locale)}/${grade}/${slug}/games/${game.id}`}
                  className="group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-brand-tint/70 sm:px-6 sm:py-4"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-book-orange text-base font-bold text-white shadow-[0_3px_0_var(--color-book-orange-deep)]">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] leading-snug font-semibold text-pretty text-ink sm:text-base">
                      {(topic.subtitle ?? topic.title)[locale]}
                    </span>
                    <span className="mt-1 block text-[13px] text-ink-3">
                      {[chapter?.title[locale], fill(t.school.pageN, topic.page)].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-tint text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-on-brand"
                  >
                    <ArrowRightIcon size={16} weight="bold" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </Container>
    </>
  );
}
