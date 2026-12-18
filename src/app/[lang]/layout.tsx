import type { Metadata, Viewport } from "next";
import { Nunito, Onest } from "next/font/google";
import { Providers } from "@/components/providers";
import { locales } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/server";
import { a11yBootScript } from "@/lib/a11y";
import "../globals.css";

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin", "latin-ext", "cyrillic"],
  display: "swap",
});

// Rounded face used by the "AHA! Matematika" textbooks — for lessons.
const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["500", "600", "700", "800", "900"],
  display: "swap",
});

const htmlLang = { uz: "uz-Latn", ru: "ru", en: "en" } as const;

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  return {
    title: {
      default: `${t.site.name} — ${t.site.tagline}`,
      template: `%s · ${t.site.name}`,
    },
    description: t.site.description,
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(locales.map((l) => [htmlLang[l], `/${l}`])),
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#faf9f6",
};

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);

  return (
    <html
      lang={htmlLang[locale]}
      className={`${onest.variable} ${nunito.variable} antialiased`}
      // globals.css sets smooth scrolling for in-page anchors; this tells Next.js
      // to switch it off during route transitions.
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: a11yBootScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-ink px-4 py-2 text-sm text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {t.nav.skip}
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
