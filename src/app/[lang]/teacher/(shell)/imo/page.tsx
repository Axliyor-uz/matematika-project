import type { Metadata } from "next";
import { TeacherImo } from "@/components/teacher/sections";
import { getDictionary } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.teacher.nav.imo };
}

export default async function Page() {
  const t = await getDictionary();
  return <TeacherImo t={t} />;
}
