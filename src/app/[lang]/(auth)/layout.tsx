import Link from "next/link";
import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme";
import { getDictionary, getLocale } from "@/i18n/server";
import { routes } from "@/lib/routes";

/** Sign in / Sign up: a quiet frame — the institute mark, the theme switch and the form. */
export default async function AuthLayout({ children }: LayoutProps<"/[lang]">) {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);

  return (
    <div className="relative isolate flex flex-1 flex-col">
      <div aria-hidden="true" className="bg-graph pointer-events-none absolute inset-x-0 top-0 -z-10 h-[32rem]" />

      <header className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-[4.75rem] lg:px-8">
        <Link
          href={routes.home(locale)}
          aria-label={`${t.site.instituteFull} — ${t.nav.home}`}
          className="min-w-0 rounded-xl"
        >
          <Brand lines={t.site.institute} preload textClassName="max-[359px]:hidden" />
        </Link>
        <ThemeToggle labels={t.nav.theme} />
      </header>

      <main id="main" className="flex flex-1 flex-col items-center px-4 pt-8 pb-16 sm:px-6 sm:pt-14 lg:pt-16">
        {children}
      </main>
    </div>
  );
}
