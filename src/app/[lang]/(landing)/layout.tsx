import { SiteHeader } from "@/components/layout/site-header";

/** Public pages (home, about, news, contact): the simple header. */
export default function LandingLayout({ children }: LayoutProps<"/[lang]">) {
  return (
    <>
      <SiteHeader variant="public" />
      <main id="main" className="flex-1">
        {children}
      </main>
    </>
  );
}
