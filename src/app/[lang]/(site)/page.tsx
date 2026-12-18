import { getDictionary, getLocale } from "@/i18n/server";
import { HeroSection } from "@/components/home/hero-section";
import { LearningPaths } from "@/components/home/learning-paths";
import { ApproachSection } from "@/components/home/approach-section";
import { OlympiadSection } from "@/components/home/olympiad-section";
import { StartSection } from "@/components/home/start-section";
import { SiteFooter } from "@/components/home/site-footer";
import { mathFont } from "@/components/home/math";

export default async function HomePage() {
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
