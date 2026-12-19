import type { Metadata } from "next";
import Link from "next/link";
import { RoleCard } from "@/components/auth/role-card";
import { getDictionary, getLocale } from "@/i18n/server";
import { roles } from "@/lib/roles";
import { routes } from "@/lib/routes";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.auth.signup.title };
}

export default async function SignupPage() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  const s = t.auth.signup;

  return (
    <div className="w-full max-w-5xl">
      <header className="mx-auto max-w-xl text-center">
        <h1 className="text-title">{s.title}</h1>
        <p className="mt-3 text-lead text-ink-2">{s.text}</p>
      </header>

      <ul className="mx-auto mt-10 grid max-w-md gap-4 sm:max-w-none sm:grid-cols-3 sm:gap-5 lg:mt-12">
        {roles.map((role) => (
          <li key={role}>
            <RoleCard
              role={role}
              // Only the teacher area is open for now; student and parent cannot be chosen yet.
              href={role === "teacher" ? routes.role(locale, role) : undefined}
              title={s.roles[role].title}
              text={s.roles[role].text}
              cta={s.choose}
              locked={t.nav.soon}
            />
          </li>
        ))}
      </ul>

      <p className="mt-10 text-center text-[15px] text-ink-2">
        {s.hasAccount}{" "}
        <Link href={routes.login(locale)} className="rounded font-semibold text-brand hover:text-brand-hover hover:underline">
          {s.toLogin}
        </Link>
      </p>
    </div>
  );
}
