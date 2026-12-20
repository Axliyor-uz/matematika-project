import type { Metadata } from "next";
import { TeacherImo } from "@/components/teacher/sections";
import { getDictionary } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.home.programs.items.imo.title };
}

export default async function ImoPage() {
  const t = await getDictionary();
  return <TeacherImo t={t} />;
}
