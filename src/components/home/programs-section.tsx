import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { cn } from "@/lib/cn";
import { pill } from "@/lib/pill";
import { CertificateArt } from "@/components/art/certificate-art";
import { ImoArt } from "@/components/art/imo-art";
import { SatArt } from "@/components/art/sat-art";
import { Container, SectionHeader, SoonTag } from "./primitives";

type ProgramKey = keyof Dictionary["home"]["programs"]["items"];

/** Each program card gets its own paper texture behind the art. */
const textures: Record<ProgramKey, string> = {
  // Graph paper: problem solving.
  imo: "bg-plot [mask-image:radial-gradient(90%_80%_at_70%_100%,#000,transparent_75%)]",
  // Ruled exam paper.
  certificate:
    "bg-[repeating-linear-gradient(to_bottom,transparent_0_27px,var(--color-grid)_27px_28px)] [mask-image:radial-gradient(90%_80%_at_70%_100%,#000,transparent_75%)]",
  // Dotted answer-sheet paper.
  sat: "bg-dots [mask-image:radial-gradient(90%_80%_at_70%_100%,#000,transparent_75%)]",
};

function ProgramCard({
  id,
  item,
  art,
  cta,
  soon,
  href,
}: {
  id: ProgramKey;
  item: { title: string; text: string };
  art: React.ReactNode;
  cta: string;
  soon: string;
  /** Missing while the program has no page: the card shows "soon" instead of its button. */
  href?: string;
}) {
  const body = (
    <>
      <div aria-hidden="true" className={cn("absolute inset-0 -z-10", textures[id])} />
      <div
        aria-hidden="true"
        className="absolute -top-32 -left-24 -z-10 size-[26rem] rounded-full bg-art-paper/70 blur-3xl dark:bg-art-paper/40"
      />

      <div className="px-7 pt-8 sm:px-10 sm:pt-10">
        <h3 className="text-[clamp(2rem,1.6rem+1.3vw,2.75rem)] leading-[1.05] font-semibold tracking-[-0.035em] text-ink">
          {item.title}
        </h3>
        <p className="mt-3 max-w-md text-lead text-pretty text-ink-2">{item.text}</p>
        <div className="mt-7">
          {href ? (
            <span className={cn(pill.base, pill.md, pill.primary)}>
              {cta}
              <ArrowRightIcon
                aria-hidden="true"
                size={16}
                weight="bold"
                className="transition-transform duration-300 ease-(--ease-spring) group-hover:translate-x-0.5"
              />
            </span>
          ) : (
            <SoonTag className="bg-art-paper/80 px-4 py-2 text-sm ring-1 ring-line">{soon}</SoonTag>
          )}
        </div>
      </div>

      <div className="mt-auto px-6 pt-8 pb-5 sm:px-12 sm:pb-8 md:max-lg:px-4">{art}</div>
    </>
  );

  const card =
    "group relative isolate flex h-full flex-col overflow-hidden rounded-[2rem] bg-[linear-gradient(155deg,var(--color-art-plate)_0%,var(--color-art-plate-2)_100%)] ring-1 ring-art-mint-2/70 dark:ring-art-mint-2";

  return href ? (
    <Link
      href={href}
      className={cn(
        card,
        "transition-[box-shadow,translate] duration-300 ease-(--ease-out-quart) hover:-translate-y-1 hover:shadow-card-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand motion-reduce:transition-none motion-reduce:hover:translate-y-0",
      )}
    >
      {body}
    </Link>
  ) : (
    <div className={card}>{body}</div>
  );
}

/** Olympiad and exam preparation: a separate offering, so a separate look. */
export function ProgramsSection({ t }: { t: Dictionary }) {
  const p = t.home.programs;
  const programs: { key: ProgramKey; art: React.ReactNode; href?: string }[] = [
    { key: "imo", art: <ImoArt /> },
    { key: "certificate", art: <CertificateArt /> },
    { key: "sat", art: <SatArt /> },
  ];

  return (
    // id="olympiad": the header's olympiad menu links here.
    <section id="olympiad" aria-labelledby="programs-title" className="pb-20 lg:pb-28">
      <Container>
        <SectionHeader id="programs-title" eyebrow={p.eyebrow} title={p.title} text={p.text} />
        <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-6">
          {programs.map((program, i) => (
            // On tablets the third card sits centred under the first two.
            <li key={program.key} className={cn(i === 2 && "md:max-lg:col-span-2 md:max-lg:mx-auto md:max-lg:w-[calc(50%-0.625rem)]")}>
              <ProgramCard
                id={program.key}
                item={p.items[program.key]}
                art={program.art}
                cta={p.cta}
                soon={t.nav.soon}
                href={program.href}
              />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
