import { previewAccount } from "@/components/account/preview-account";
import { SiteHeader } from "@/components/layout/site-header";
import { getDictionary, getLocale } from "@/i18n/server";

/** Teacher area: the learning header, signed in (profile menu). */
export default async function TeacherLayout({ children }: LayoutProps<"/[lang]/teacher">) {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);

  return (
    <>
      <SiteHeader account={previewAccount(t, locale, "teacher")} />
      <main id="main" className="flex-1">
        {children}
      </main>
    </>
  );
}
