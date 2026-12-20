import { getDictionary, getLocale } from "@/i18n/server";
import { SiteFooter } from "@/components/layout/site-footer";
import { CtaSection } from "./cta-section";
import { ModulesSection } from "./modules-section";
import { HeroSection } from "./hero-section";
import { LevelsSection } from "./levels-section";
import { mathFont } from "./math";
import { ProgramsSection } from "./programs-section";

/** The home page sections and footer. Shared by `/` and the teacher area. */
export async function HomeContent() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);

  return (
    // mathFont: formulas inside the illustrations use `font-math`.
    <div className={mathFont.variable}>
      <HeroSection t={t} locale={locale} />
      <LevelsSection t={t} locale={locale} />
      <ProgramsSection t={t} />
      <ModulesSection t={t} locale={locale} />
      <CtaSection t={t} locale={locale} />
      <SiteFooter t={t} locale={locale} />
    </div>
  );
}
