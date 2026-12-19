import type { ComponentType, ReactNode } from "react";
import {
  BookOpenTextIcon,
  ChartBarIcon,
  CircleIcon,
  HashIcon,
  ScalesIcon,
  SquaresFourIcon,
  TriangleIcon,
  WaveSineIcon,
  ChartLineUpIcon,
  ClockCounterClockwiseIcon,
  DiceFiveIcon,
  ExamIcon,
  FunctionIcon,
  GridFourIcon,
  ListChecksIcon,
  PencilSimpleLineIcon,
  TrophyIcon,
} from "@phosphor-icons/react/ssr";
import type { IconProps } from "@phosphor-icons/react";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { CertificateArt } from "@/components/art/certificate-art";
import { ImoArt } from "@/components/art/imo-art";
import { KindergartenArt } from "@/components/art/kindergarten-art";
import { SatArt } from "@/components/art/sat-art";
import { UniversityArt } from "@/components/art/university-art";
import { cn } from "@/lib/cn";

type Item = { key: string; title: string; text: string; icon: ComponentType<IconProps>; tone: string };

/**
 * A section that is still being prepared: a banner with its drawing and a
 * plain status, then what the section will hold. Nothing here links anywhere,
 * because none of it exists yet.
 */
function SectionPage({
  title,
  text,
  status,
  art,
  listTitle,
  items,
}: {
  title: string;
  text: string;
  status: string;
  art: ReactNode;
  listTitle: string;
  items: Item[];
}) {
  return (
    <div className="space-y-8">
      <section className="relative isolate overflow-hidden rounded-[1.75rem] bg-[linear-gradient(140deg,var(--color-art-plate),var(--color-art-plate-2))] ring-1 ring-art-mint-2/70">
        <span
          aria-hidden="true"
          className="bg-plot absolute inset-0 -z-10 opacity-60 [mask-image:linear-gradient(90deg,transparent,black_60%)]"
        />
        <div className="grid items-center gap-6 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_15rem] lg:p-10 xl:grid-cols-[minmax(0,1fr)_19rem]">
          <div className="animate-rise motion-reduce:animate-none">
            <span className="inline-flex h-7 items-center gap-2 rounded-full bg-surface/80 px-3 text-[13px] font-semibold text-ink-2 ring-1 ring-line">
              <span aria-hidden="true" className="size-1.5 animate-pulse rounded-full bg-gold motion-reduce:animate-none" />
              {status}
            </span>
            <h1 className="mt-4 text-[clamp(1.85rem,1.4rem+1.6vw,2.6rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-balance text-ink">
              {title}
            </h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-pretty text-ink-2 sm:text-base">{text}</p>
          </div>
          <div className="hidden md:block">{art}</div>
        </div>
      </section>

      <section aria-labelledby="section-contents">
        <h2 id="section-contents" className="text-lg font-semibold tracking-tight text-ink">
          {listTitle}
        </h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]">
          {items.map(({ key, title, text, icon: Icon, tone }, i) => (
            <li
              key={key}
              style={{ animationDelay: `${80 + i * 60}ms` }}
              className="flex animate-rise flex-col rounded-[1.25rem] bg-surface p-5 shadow-card ring-1 ring-line motion-reduce:animate-none"
            >
              <span className={cn("grid size-11 place-items-center rounded-xl", tone)}>
                <Icon aria-hidden="true" size={22} weight="duotone" />
              </span>
              <h3 className="mt-4 text-[15px] font-semibold text-ink">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-pretty text-ink-3">{text}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

const tones = {
  brand: "bg-brand-soft text-brand-ink",
  sky: "bg-art-sky-soft text-uni-ink",
  sun: "bg-art-sun-soft text-gold-ink",
  coral: "bg-art-coral-soft text-warm-ink",
};

export function TeacherUniversity({ t }: { t: Dictionary }) {
  const s = t.menu.university.subjects;
  const icons = { analysis: FunctionIcon, algebra: GridFourIcon, probability: DiceFiveIcon };
  const tone = { analysis: tones.brand, algebra: tones.sky, probability: tones.sun };
  return (
    <SectionPage
      title={t.home.levels.items.university.title}
      text={t.home.levels.items.university.text}
      status={t.teacher.sections.status}
      art={<UniversityArt />}
      listTitle={t.uni.courses}
      items={(["analysis", "algebra", "probability"] as const).map((key) => ({
        key,
        ...s[key],
        icon: icons[key],
        tone: tone[key],
      }))}
    />
  );
}

export function TeacherImo({ t }: { t: Dictionary }) {
  const o = t.menu.olympiad.items;
  const icons = { prep: BookOpenTextIcon, practice: PencilSimpleLineIcon, archive: ClockCounterClockwiseIcon, contests: TrophyIcon };
  const tone = { prep: tones.brand, practice: tones.sky, archive: tones.coral, contests: tones.sun };
  return (
    <SectionPage
      title={t.home.programs.items.imo.title}
      text={t.home.programs.items.imo.text}
      status={t.teacher.sections.status}
      art={<ImoArt />}
      listTitle={t.teacher.sections.contents}
      items={(["prep", "practice", "archive", "contests"] as const).map((key) => ({
        key,
        ...o[key],
        icon: icons[key],
        tone: tone[key],
      }))}
    />
  );
}

export function TeacherCertificate({ t }: { t: Dictionary }) {
  const c = t.teacher.sections.certificate;
  const icons = { review: ListChecksIcon, tests: ExamIcon, mock: ChartLineUpIcon };
  const tone = { review: tones.brand, tests: tones.sky, mock: tones.sun };
  return (
    <SectionPage
      title={t.home.programs.items.certificate.title}
      text={t.home.programs.items.certificate.text}
      status={t.teacher.sections.status}
      art={<CertificateArt />}
      listTitle={t.teacher.sections.contents}
      items={(["review", "tests", "mock"] as const).map((key) => ({ key, ...c[key], icon: icons[key], tone: tone[key] }))}
    />
  );
}

export function TeacherKindergarten({ t }: { t: Dictionary }) {
  const k = t.teacher.sections.kindergarten;
  const icons = { count: HashIcon, shapes: TriangleIcon, compare: ScalesIcon, patterns: CircleIcon };
  const tone = { count: tones.sun, shapes: tones.coral, compare: tones.sky, patterns: tones.brand };
  return (
    <SectionPage
      title={t.teacher.nav.kindergarten}
      text={t.home.levels.items.kindergarten.text}
      status={t.teacher.sections.status}
      art={<KindergartenArt />}
      listTitle={t.teacher.sections.contents}
      items={(["count", "shapes", "compare", "patterns"] as const).map((key) => ({ key, ...k[key], icon: icons[key], tone: tone[key] }))}
    />
  );
}

export function TeacherSat({ t }: { t: Dictionary }) {
  const s = t.teacher.sections.sat;
  const icons = { algebra: SquaresFourIcon, advanced: WaveSineIcon, data: ChartBarIcon, geometry: TriangleIcon };
  const tone = { algebra: tones.brand, advanced: tones.sky, data: tones.sun, geometry: tones.coral };
  return (
    <SectionPage
      title={t.teacher.nav.sat}
      text={s.text}
      status={t.teacher.sections.status}
      art={<SatArt />}
      listTitle={t.teacher.sections.contents}
      items={(["algebra", "advanced", "data", "geometry"] as const).map((key) => ({ key, ...s[key], icon: icons[key], tone: tone[key] }))}
    />
  );
}
