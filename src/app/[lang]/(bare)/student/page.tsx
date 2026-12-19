import type { Metadata } from "next";
import { BackOnlyPage } from "@/components/auth/back-only-page";
import { getDictionary } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.auth.signup.roles.student.title };
}

export default function StudentPage() {
  return <BackOnlyPage />;
}
