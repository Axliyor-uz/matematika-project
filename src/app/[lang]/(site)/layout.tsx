import { getDictionary, getLocale } from "@/i18n/server";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SoonToaster } from "@/components/teacher/soon-toast";

/** Learning catalogue (school, university): the header with the section menus, and the footer. */
export default async function SiteLayout({ children }: LayoutProps<"/[lang]">) {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter t={t} locale={locale} />
      {/* "Coming soon" notice for lesson steps that are not made yet (see showSoon). */}
      <SoonToaster title={t.teacher.topic.soonTitle} text={t.teacher.topic.soonText} />
    </>
  );
}
