import { BookOpenTextIcon, GameControllerIcon, PencilSimpleLineIcon } from "@phosphor-icons/react/ssr";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { Container, Eyebrow } from "./primitives";

/* Each principle gets a small diagram that *is* the idea, not a decoration. */

/** 3 × 4 = 12, seen as an array of dots. */
function ArrayDiagram() {
  return (
    <svg viewBox="0 0 112 64" aria-hidden="true" className="h-16 w-auto">
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} cx={14 + (i % 4) * 16} cy={14 + Math.floor(i / 4) * 16} r="5" className="fill-brand" />
      ))}
      <path d="M6,6 v40" className="stroke-ink-3" strokeWidth="1.25" />
      <text x="84" y="35" className="fill-ink-2 font-math" fontSize="15">
        3×4
      </text>
    </svg>
  );
}

/** ¾ as a bar split into quarters. */
function FractionDiagram() {
  return (
    <svg viewBox="0 0 112 64" aria-hidden="true" className="h-16 w-auto">
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={4 + i * 19}
          y="18"
          width="19"
          height="26"
          className={i < 3 ? "fill-gold stroke-gold-ink/40" : "fill-surface stroke-ink/30"}
          strokeWidth="1.25"
        />
      ))}
      <text x="94" y="28" className="fill-ink-2 font-math" fontSize="14" textAnchor="middle">3</text>
      <line x1="87" y1="33" x2="101" y2="33" className="stroke-ink-2" strokeWidth="1.25" />
      <text x="94" y="47" className="fill-ink-2 font-math" fontSize="14" textAnchor="middle">4</text>
    </svg>
  );
}

/** A tile dragged into its slot. */
function DragDiagram() {
  return (
    <svg viewBox="0 0 112 64" aria-hidden="true" className="h-16 w-auto">
      <rect x="62" y="14" width="34" height="34" rx="8" fill="none" className="stroke-ink/35" strokeDasharray="4 4" strokeWidth="1.5" />
      <rect x="18" y="20" width="34" height="34" rx="8" className="fill-brand-soft stroke-brand" strokeWidth="1.5" />
      <text x="35" y="43" className="fill-brand-ink font-math" fontSize="16" textAnchor="middle">7</text>
      <path d="M50,12 C60,2 72,2 80,10" fill="none" className="stroke-brand" strokeWidth="1.5" strokeDasharray="2 3" />
      <path d="M76,6 l5,4 l-6,2" fill="none" className="stroke-brand" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Steps that build on each other. */
function StepsDiagram() {
  return (
    <svg viewBox="0 0 112 64" aria-hidden="true" className="h-16 w-auto">
      <path d="M6,56 H30 V42 H54 V28 H78 V14 H102" fill="none" className="stroke-ink/35" strokeWidth="1.5" />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={18 + i * 24} cy={50 - i * 14} r="4.5" className={i < 3 ? "fill-brand" : "fill-surface stroke-brand"} strokeWidth="1.75" />
      ))}
    </svg>
  );
}

const diagrams = {
  concepts: ArrayDiagram,
  visual: FractionDiagram,
  interactive: DragDiagram,
  progression: StepsDiagram,
};

export function ApproachSection({ t }: { t: Dictionary }) {
  const a = t.home.approach;
  const keys = ["concepts", "visual", "interactive", "progression"] as const;
  const flow = [
    { icon: BookOpenTextIcon, title: t.school.book, text: t.school.bookText },
    { icon: PencilSimpleLineIcon, title: t.school.workbook, text: t.school.workbookText },
    { icon: GameControllerIcon, title: t.school.games, text: t.school.gamesText },
  ];

  return (
    <section aria-labelledby="approach-title" className="border-y border-line bg-surface py-20 lg:py-28">
      <Container className="grid gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow>{a.eyebrow}</Eyebrow>
          <h2 id="approach-title" className="mt-4 text-title text-balance">
            {a.title}
          </h2>
          <p className="mt-5 max-w-md text-lead text-pretty text-ink-2">{a.text}</p>

          {/* The real structure of every topic page */}
          <div className="mt-10 rounded-2xl bg-paper p-5 ring-1 ring-line">
            <p className="text-sm font-semibold text-ink">{a.flow}</p>
            <ol className="mt-4 grid gap-4">
              {flow.map(({ icon: Icon, title, text }, i) => (
                <li key={title} className="relative flex gap-3.5">
                  {i < flow.length - 1 && (
                    <span aria-hidden="true" className="absolute top-10 bottom-[-0.75rem] left-[1.1875rem] w-px bg-line-strong" />
                  )}
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface text-brand ring-1 ring-line">
                    <Icon size={20} />
                  </span>
                  <span className="pt-0.5">
                    <span className="block text-[15px] font-semibold">{title}</span>
                    <span className="block text-[13px] leading-snug text-ink-3">{text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <ol className="grid border-t border-line sm:grid-cols-2">
          {keys.map((key, i) => {
            const Diagram = diagrams[key];
            return (
              <li
                key={key}
                className="border-b border-line py-8 sm:px-8 sm:odd:border-r sm:odd:pl-0 sm:even:pr-0 lg:py-10"
              >
                <div className="flex items-start justify-between gap-4">
                  <Diagram />
                  <span className="font-math text-lg text-ink-3 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="mt-6 text-heading">{a.items[key].title}</h3>
                <p className="mt-2 text-body text-pretty text-ink-2">{a.items[key].text}</p>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
