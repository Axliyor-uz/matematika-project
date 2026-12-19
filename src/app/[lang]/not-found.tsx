import Link from "next/link";
import { getDictionary, getLocale } from "@/i18n/server";
import { SiteHeader } from "@/components/layout/site-header";

export default async function NotFound() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);

  return (
    <>
      <SiteHeader variant="public" />
      <section id="main" className="relative isolate">
        <div
          aria-hidden="true"
          className="bg-graph pointer-events-none absolute inset-x-0 top-0 -z-10 h-112"
        />
        <div className="mx-auto flex max-w-xl flex-col items-center px-4 pt-20 pb-10 text-center sm:pt-28">
          <p className="text-[clamp(5rem,22vw,9rem)] leading-none font-semibold tracking-[-0.07em] text-brand">
            404
          </p>
          <h1 className="mt-6 text-2xl font-semibold tracking-tight">
            {t.notFound.title}
          </h1>
          <p className="mt-2 text-ink-2">{t.notFound.text}</p>
          <Link
            href={`/${locale}`}
            className="mt-8 inline-flex h-12 items-center rounded-full bg-ink px-6 font-medium text-paper transition-transform active:scale-95"
          >
            {t.notFound.home}
          </Link>
        </div>
      </section>
    </>
  );
}
