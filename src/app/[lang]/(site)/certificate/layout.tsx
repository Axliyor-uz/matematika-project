import { getDictionary, getLocale } from "@/i18n/server";
import { Breadcrumbs } from "@/components/catalog/page-hero";
import { ExamTabs } from "@/components/exams/exam-tabs";
import { Container } from "@/components/home/primitives";
import { routes } from "@/lib/routes";

/** Diagnostics and assessment: tabs for the national certificate (default), SAT and IMO above each hub. */
export default async function CertificateLayout({ children }: LayoutProps<"/[lang]/certificate">) {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  const p = t.home.programs.items;
  const title = t.home.modules.items.find((m) => m.key === "diagnostics")!.title;

  return (
    <Container className="space-y-6 pt-8 pb-16 sm:pt-10 lg:pb-20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Breadcrumbs items={[{ label: t.nav.home, href: routes.home(locale) }, { label: title }]} label={t.nav.breadcrumb} />
        <ExamTabs
          label={title}
          tabs={[
            { href: routes.certificate(locale), label: p.certificate.title },
            { href: routes.certificate(locale, "sat"), label: p.sat.title },
            { href: routes.certificate(locale, "imo"), label: p.imo.title },
          ]}
        />
      </div>
      {children}
    </Container>
  );
}
