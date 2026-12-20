import type { Locale } from "@/i18n/config";
import { MathText } from "@/components/sat/math-text";
import { allSlots, isCorrect } from "@/content/milliy/engine";
import type { MilliyQuestion } from "@/content/milliy/types";
import { cn } from "@/lib/cn";
import { MilliyFigureView } from "./figures";
import { LETTERS, type MilliyLabels } from "./meta";

/**
 * A question as printed in the bank and the report: stem, figure, choices.
 * `reveal` marks the right answers; `given` (slot key → answer) marks the
 * student's own, so a wrong pick shows next to the right one.
 */
export function QuestionView({
  q,
  lang,
  L,
  reveal,
  given,
  focusItem,
}: {
  q: MilliyQuestion;
  lang: Locale;
  L: MilliyLabels;
  reveal: boolean;
  given?: Record<string, string>;
  /** In a block, the item to emphasise (the report opens one slot at a time). */
  focusItem?: number;
}) {
  return (
    <div className={cn("grid gap-4", q.figure && "sm:grid-cols-[minmax(0,1fr)_13rem]")}>
      <div className="min-w-0">
        <p className="text-[15px] leading-relaxed text-ink">
          <MathText text={q.prompt[lang]} />
        </p>

        {q.type === "choice" && (
          <ol className="mt-3 grid gap-1.5 sm:grid-cols-2">
            {q.choices.map((c, i) => {
              const letter = LETTERS[i];
              const right = reveal && letter === q.answer;
              const picked = given?.[q.id]?.toUpperCase() === letter;
              return (
                <Choice key={letter} letter={letter} text={c} right={right} wrong={picked && !right && reveal} picked={picked} L={L} />
              );
            })}
          </ol>
        )}

        {q.type === "match" && (
          <>
            <ol className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {q.options.map((o, i) => (
                <Choice key={i} letter={LETTERS[i]} text={o} L={L} />
              ))}
            </ol>
            <ul className="mt-3 space-y-1.5">
              {q.items.map((it, i) => {
                const mine = given?.[`${q.id}.${i}`]?.toUpperCase() ?? "";
                const ok = mine === it.answer;
                return (
                  <li
                    key={i}
                    className={cn(
                      "flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg px-3 py-2 text-sm ring-1 ring-line",
                      focusItem === i && "ring-2 ring-ink/70",
                    )}
                  >
                    <span className="min-w-0 flex-1 text-ink">
                      <MathText text={it.prompt[lang]} />
                    </span>
                    {given && (
                      <AnswerChip label={L.report.yourAnswer} value={mine || "—"} tone={!mine ? "blank" : ok ? "good" : "bad"} />
                    )}
                    {reveal && <AnswerChip label={L.report.correctAnswer} value={it.answer} tone="good" />}
                  </li>
                );
              })}
            </ul>
          </>
        )}

        {q.type === "open" && (given || reveal) && (
          <div className="mt-3 flex flex-wrap gap-2">
            {given && (
              <AnswerChip
                label={L.report.yourAnswer}
                value={given[q.id] || "—"}
                tone={!given[q.id] ? "blank" : reveal && isRightOpen(q, given[q.id]) ? "good" : "bad"}
              />
            )}
            {reveal && <AnswerChip label={L.report.correctAnswer} value={[q.answer, ...(q.accepted ?? [])].join(" · ")} tone="good" />}
          </div>
        )}
      </div>
      {q.figure && <MilliyFigureView figure={q.figure} className="self-start [&_svg]:max-h-44" label={q.skill[lang]} />}
    </div>
  );
}

const isRightOpen = (q: MilliyQuestion, value: string) => {
  const slot = allSlots.find((s) => s.question.id === q.id);
  return slot ? isCorrect(slot, value) : false;
};

function Choice({
  letter,
  text,
  right,
  wrong,
  picked,
  L,
}: {
  letter: string;
  text: string;
  right?: boolean;
  wrong?: boolean;
  picked?: boolean;
  L: MilliyLabels;
}) {
  return (
    <li
      className={cn(
        "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm transition-colors",
        right ? "bg-good-soft ring-1 ring-good/40" : wrong ? "bg-bad-soft ring-1 ring-bad/30" : "bg-paper",
      )}
    >
      <span className={cn("font-bold", right ? "text-good-ink" : wrong ? "text-bad-ink" : "text-ink-3")}>{letter}</span>
      <span className="min-w-0 flex-1 text-ink">
        <MathText text={text} />
      </span>
      {right && picked && <span className="text-xs font-semibold text-good-ink">{L.report.yourAnswer}</span>}
      {wrong && <span className="text-xs font-semibold text-bad-ink">{L.report.yourAnswer}</span>}
    </li>
  );
}

function AnswerChip({ label, value, tone }: { label: string; value: string; tone: "good" | "bad" | "blank" }) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-1.5 rounded-lg px-2.5 py-1 text-xs ring-1",
        tone === "good" ? "bg-good-soft ring-good/40" : tone === "bad" ? "bg-bad-soft ring-bad/30" : "bg-sunken ring-line",
      )}
    >
      <span className="text-ink-3">{label}</span>
      <span className="font-mono text-[13px] font-semibold text-ink">{value}</span>
    </span>
  );
}

/** The worked solution under a question. */
export function Solution({ q, lang, L }: { q: MilliyQuestion; lang: Locale; L: MilliyLabels }) {
  return (
    <div className="rounded-xl bg-brand-tint p-4 text-[14px] leading-relaxed text-ink-2 ring-1 ring-brand-soft">
      <p className="mb-1 text-xs font-semibold tracking-wide text-brand-ink uppercase">{L.report.explanation}</p>
      <MathText text={q.explanation[lang]} />
    </div>
  );
}
