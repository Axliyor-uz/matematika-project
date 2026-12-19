import type { Metadata } from "next";
import { TeacherKindergarten } from "@/components/teacher/sections";
import { getDictionary } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.teacher.nav.kindergarten };
}

export default async function Page() {
  const t = await getDictionary();
  return <TeacherKindergarten t={t} />;
}
