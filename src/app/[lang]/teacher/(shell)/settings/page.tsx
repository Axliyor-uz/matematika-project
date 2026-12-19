import type { Metadata } from "next";
import { AccountPage, AccountRow } from "@/components/account/account-page";
import { ThemeToggle } from "@/components/layout/theme";
import { getDictionary } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.account.settings.title };
}

export default async function TeacherSettingsPage() {
  const t = await getDictionary();
  const s = t.account.settings;

  return (
    <AccountPage
      title={s.title}
      text={s.text}
      className="divide-y divide-line"
      inset
    >
      <AccountRow label={s.appearance} hint={s.appearanceText}>
        <ThemeToggle labels={t.nav.theme} />
      </AccountRow>
      <AccountRow label={s.language} hint={s.languageText}>
        <span className="font-medium text-ink">{s.languageValue}</span>
      </AccountRow>
    </AccountPage>
  );
}
