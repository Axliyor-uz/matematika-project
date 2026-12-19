import { getDictionary, getLocale } from "@/i18n/server";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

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
    </>
  );
}
