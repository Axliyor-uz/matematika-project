import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { TeacherArt } from "@/components/art/mode-art";
import {
  teacherGlyphs,
  type TeacherGlyphKey,
} from "@/components/art/teacher-glyphs";
import { ToneCard } from "@/components/catalog/tone-card";
import type { AreaRole } from "@/lib/roles";
import { routes, type AreaPage } from "@/lib/routes";

type Card = {
  key: Exclude<
    TeacherGlyphKey,
    "literature" | "textbooks" | "guides" | "articles"
  >;
  page: AreaPage;
  tone: string;
};

type Group = { key: "sections" | "prep" | "resources"; cards: Card[] };

/** The dashboard mirrors the sidebar: the same three groups, in the same order. */
const teacherGroups: Group[] = [
  {
    key: "sections",
    cards: [
      {
        key: "kindergarten",
        page: "kindergarten",
        tone: "var(--color-mod-coral)",
      },
      { key: "school", page: "school", tone: "var(--color-mod-green)" },
      { key: "university", page: "university", tone: "var(--color-mod-blue)" },
    ],
  },
  {
    key: "prep",
    cards: [
      { key: "imo", page: "imo", tone: "var(--color-mod-gold)" },
      { key: "sat", page: "sat", tone: "var(--color-mod-violet)" },
      {
        key: "certificate",
        page: "certificate",
        tone: "var(--color-mod-teal)",
      },
    ],
  },
  {
    key: "resources",
    cards: [
      { key: "boardGames", page: "games", tone: "var(--color-mod-pink)" },
      { key: "library", page: "library", tone: "var(--color-mod-sky)" },
      { key: "classes", page: "classes", tone: "var(--color-mod-indigo)" },
    ],
  },
];

/** A student has the same sections and prep; their resources are the library and problem practice. */
const studentGroups: Group[] = [
  teacherGroups[0],
  teacherGroups[1],
  {
    key: "resources",
    cards: [
      { key: "library", page: "library", tone: "var(--color-mod-sky)" },
      { key: "practice", page: "practice", tone: "var(--color-mod-indigo)" },
    ],
  },
];

/** Role-area dashboard: a greeting, then every section of the area as a card. */
export function TeacherDashboard({
  t,
  locale,
  name,
  role = "teacher",
}: {
  t: Dictionary;
  locale: Locale;
  name: string;
  role?: AreaRole;
}) {
  const T = t.teacher;
  const groups = role === "student" ? studentGroups : teacherGroups;
  const lead = role === "student" ? t.student.home.text : T.home.text;

  return (
    <div className="space-y-10">
      <section className="relative isolate overflow-hidden rounded-[1.75rem] bg-[linear-gradient(140deg,var(--color-art-plate),var(--color-art-plate-2))] ring-1 ring-art-mint-2/70">
        <span
          aria-hidden="true"
          className="bg-plot absolute inset-0 -z-10 opacity-60 [mask-image:linear-gradient(90deg,transparent,black_60%)]"
        />
        <div className="grid items-center gap-6 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_14rem] lg:px-10 lg:py-9 xl:grid-cols-[minmax(0,1fr)_17rem]">
          <div className="animate-rise motion-reduce:animate-none">
            <h1 className="text-[clamp(1.85rem,1.4rem+1.6vw,2.6rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-balance text-ink">
              {T.greeting.replace("{name}", name)}
            </h1>
            <p className="mt-2.5 text-[15px] leading-relaxed text-ink-2 sm:text-base">
              {lead}
            </p>
          </div>
          <div className="hidden md:block">
            <TeacherArt />
          </div>
        </div>
      </section>

      {groups.map((group, gi) => (
        <section key={group.key} aria-labelledby={`dash-${group.key}`}>
          <h2
            id={`dash-${group.key}`}
            className="mb-4 flex items-center gap-2.5 text-[13px] font-semibold tracking-[0.08em] text-ink-3 uppercase"
          >
            <span aria-hidden="true" className="h-px w-5 bg-line-strong" />
            {T.sidebar[group.key]}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {group.cards.map((card, i) => (
              <ToneCard
                key={card.key}
                tone={card.tone}
                glyph={teacherGlyphs[card.key]}
                title={T.nav[card.key]}
                text={T.home.cards[card.key]}
                href={routes.area(locale, role, card.page)}
                delay={gi * 90 + i * 60}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
