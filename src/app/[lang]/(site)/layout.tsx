import { SiteHeader } from "@/components/layout/site-header";

/** Learning catalogue (school, university): the header with the section menus. */
export default function SiteLayout({ children }: LayoutProps<"/[lang]">) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
    </>
  );
}
