import type { Metadata } from "next";
import { AccountPage, AccountRow } from "@/components/account/account-page";
import { Avatar } from "@/components/account/avatar";
import { previewAccount } from "@/components/account/preview-account";
import { getDictionary, getLocale } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.account.profile.title };
}

export default async function StudentProfilePage() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  const p = t.account.profile;
  const account = previewAccount(t, locale, "student");

  return (
    <AccountPage title={p.title} text={p.text} inset>
      <div className="flex items-center gap-4 bg-brand-tint px-5 py-6 sm:px-6">
        <Avatar name={account.name} className="size-16 text-2xl" />
        <div className="min-w-0">
          <p className="truncate text-heading">{account.name}</p>
          {account.role !== account.name && (
            <p className="mt-0.5 text-sm font-medium text-brand-ink">
              {account.role}
            </p>
          )}
        </div>
      </div>
      <div className="divide-y divide-line">
        <AccountRow label={p.name}>{account.name}</AccountRow>
        <AccountRow label={p.role}>{account.role}</AccountRow>
      </div>
    </AccountPage>
  );
}
