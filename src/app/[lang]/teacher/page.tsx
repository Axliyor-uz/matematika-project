import type { Metadata } from "next";
import { HomeContent } from "@/components/home/home-content";
import { getDictionary, getLocale } from "@/i18n/server";
import { routes } from "@/lib/routes";

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  return {
    title: t.auth.signup.roles.teacher.title,
    // Same content as the home page for now.
    alternates: { canonical: routes.home(locale) },
  };
}

/** Teacher home: for now the home page content. */
export default function TeacherPage() {
  return <HomeContent />;
}
