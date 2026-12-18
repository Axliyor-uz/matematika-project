import Link from "next/link";
import { gradeLabel, grades } from "@/content/education";
import { gradeTopics } from "@/content/topics";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { Brand } from "./brand";
import { Container } from "@/components/home/primitives";

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      <ul className="mt-4 grid gap-2.5 text-[15px] text-ink-2">{children}</ul>
    </div>
  );
}

const linkClass = "transition-colors hover:text-brand";

/** Homepage footer. Contact details are left out until the project has them. */
export function SiteFooter({ t, locale }: { t: Dictionary; locale: Locale }) {
  const base = `/${locale}`;
  const f = t.home.footer;

  return (
    <footer className="border-t border-line bg-surface">
      <Container className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1.4fr] lg:py-16">
        <div className="max-w-xs">
          <Link href={base} aria-label={t.site.instituteFull} className="inline-flex rounded-2xl">
            <Brand lines={t.site.institute} />
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-ink-3">{t.site.description}</p>
        </div>

        <Column title={f.learning}>
          <li><Link href={`${base}/school`} className={linkClass}>{t.nav.school}</Link></li>
          <li><Link href={`${base}/university`} className={linkClass}>{t.nav.university}</Link></li>
          <li><Link href={`${base}#olympiad`} className={linkClass}>{t.nav.olympiad}</Link></li>
        </Column>

        <Column title={f.grades}>
          <li className="grid grid-cols-4 gap-x-4 gap-y-2.5 sm:grid-cols-3">
            {grades.map((n) => (
              <Link
                key={n}
                href={gradeTopics[n] ? `${base}/school/${n}` : `${base}/school`}
                className={linkClass}
              >
                {gradeLabel(t.school.grade, n)}
              </Link>
            ))}
          </li>
        </Column>

      </Container>

      <div className="border-t border-line">
        <Container className="flex flex-col gap-2 py-6 text-[13px] text-ink-3 sm:flex-row sm:items-center sm:justify-between">
          <p>© {t.site.instituteFull}</p>
          <p>{f.note}</p>
        </Container>
      </div>
    </footer>
  );
}
