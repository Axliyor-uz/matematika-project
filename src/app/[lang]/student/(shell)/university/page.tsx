import type { Metadata } from "next";
import { TeacherUniversity } from "@/components/teacher/sections";
import { getDictionary } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.teacher.nav.university };
}

export default async function StudentUniversityPage() {
  const t = await getDictionary();
  return <TeacherUniversity t={t} />;
}
