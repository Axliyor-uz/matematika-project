import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import { getDictionary, getLocale } from "@/i18n/server";
import { routes } from "@/lib/routes";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.nav.signIn };
}

export default async function LoginPage() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  const l = t.auth.login;

  return (
    <div className="w-full max-w-[27rem]">
      <section
        aria-labelledby="login-title"
        className="rounded-[1.5rem] bg-surface p-6 shadow-card ring-1 ring-line sm:p-9"
      >
        <h1 id="login-title" className="text-[1.75rem] leading-tight font-semibold tracking-[-0.025em]">
          {l.title}
        </h1>
        <p className="mt-2 text-body text-ink-2">{l.text}</p>
        <LoginForm labels={l} />
      </section>

      <p className="mt-6 text-center text-[15px] text-ink-2">
        {l.noAccount}{" "}
        <Link href={routes.signup(locale)} className="rounded font-semibold text-brand hover:text-brand-hover hover:underline">
          {l.toSignup}
        </Link>
      </p>
    </div>
  );
}
