import Link from "next/link";
import { ArrowUpIcon } from "@phosphor-icons/react/ssr";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import { routes } from "@/lib/routes";
import { Container } from "@/components/home/primitives";
import { Brand } from "./brand";

type FooterLink = { key: string; title: string; href: string };

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

function Column({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-brand-ink">{title}</h2>
      <ul className="mt-4 grid gap-3 text-[15px] text-ink-2">
        {links.map((link) => (
          <li key={link.key}>
            <Link href={link.href} className={`rounded-sm transition-colors hover:text-brand ${focusRing}`}>
              {link.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Site footer on a soft green ground: brand, the learning offer and the institute pages. */
export function SiteFooter({ t, locale }: { t: Dictionary; locale: Locale }) {
  const f = t.home.footer;
  const home = routes.home(locale);
  const levels = t.home.levels.items;
  const programs = t.home.programs.items;

  return (
    <footer className="relative isolate overflow-hidden border-t border-art-mint-2/60 bg-[linear-gradient(180deg,var(--color-art-plate),var(--color-art-plate-2))]">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-plot [mask-image:linear-gradient(to_bottom,#000,transparent_70%)]"
      />
      <Container className="grid gap-12 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)] lg:gap-16 lg:py-20">
        <div className="flex max-w-sm flex-col items-start">
          <Link href={home} aria-label={t.site.instituteFull} className="inline-flex rounded-2xl">
            <Brand lines={t.site.institute} />
          </Link>
          <p className="mt-5 text-[15px] leading-relaxed text-pretty text-ink-2">{t.site.description}</p>
          <a
            href="#top"
            className={`mt-7 inline-flex items-center gap-1.5 rounded-full bg-art-paper/80 px-3.5 py-2 text-[13px] font-semibold text-brand-ink ring-1 ring-art-mint-2 transition-colors hover:bg-art-paper ${focusRing}`}
          >
            <ArrowUpIcon aria-hidden="true" size={14} weight="bold" />
            {f.top}
          </a>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3">
          {/* Sections without a page yet point to their card on the home page. */}
          <Column
            title={f.levels}
            links={[
              { key: "kindergarten", title: levels.kindergarten.title, href: `${home}#paths` },
              { key: "school", title: levels.school.title, href: routes.school(locale) },
              { key: "university", title: levels.university.title, href: routes.university(locale) },
            ]}
          />
          <Column
            title={f.programs}
            links={[
              { key: "imo", title: programs.imo.title, href: `${home}#olympiad` },
              { key: "certificate", title: programs.certificate.title, href: `${home}#olympiad` },
            ]}
          />
          <Column
            title={f.institute}
            links={[
              { key: "about", title: t.nav.about, href: routes.about(locale) },
              { key: "news", title: t.nav.news, href: routes.news(locale) },
              { key: "contact", title: t.nav.contact, href: routes.contact(locale) },
            ]}
          />
        </div>
      </Container>
    </footer>
  );
}
