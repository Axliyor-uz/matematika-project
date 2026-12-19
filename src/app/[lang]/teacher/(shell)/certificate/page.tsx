import type { Metadata } from "next";
import { TeacherCertificate } from "@/components/teacher/sections";
import { getDictionary } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.teacher.nav.certificate };
}

export default async function TeacherCertificatePage() {
  const t = await getDictionary();
  return <TeacherCertificate t={t} />;
}
