import { getDictionary, getLocale } from "@/i18n/server";
import { SiteFooter } from "@/components/layout/site-footer";
import { ApproachSection } from "./approach-section";
import { HeroSection } from "./hero-section";
import { LearningPaths } from "./learning-paths";
import { mathFont } from "./math";
import { OlympiadSection } from "./olympiad-section";
import { StartSection } from "./start-section";

/** The home page sections and footer. Shared by `/` and the teacher area. */
export async function HomeContent() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);

  return (
    <div className={mathFont.variable}>
      <HeroSection t={t} locale={locale} />
      <LearningPaths t={t} locale={locale} />
      <ApproachSection t={t} />
      <OlympiadSection t={t} locale={locale} />
      <StartSection t={t} locale={locale} />
      <SiteFooter t={t} locale={locale} />
    </div>
  );
}
