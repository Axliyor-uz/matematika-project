import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, ChalkboardTeacherIcon } from "@phosphor-icons/react/ssr";
import { LoginForm } from "@/components/auth/login-form";
import { getDictionary, getLocale } from "@/i18n/server";
import { cn } from "@/lib/cn";
import { pill } from "@/lib/pill";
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

        <div className="my-6 flex items-center gap-3 text-[13px] font-medium text-ink-3" aria-hidden="true">
          <span className="h-px flex-1 bg-line" />
          {l.or}
          <span className="h-px flex-1 bg-line" />
        </div>

        {/* No accounts yet: the demo opens the teacher area directly. */}
        <Link href={routes.role(locale, "teacher")} className={cn(pill.base, pill.lg, pill.secondary, "h-auto min-h-12 w-full py-2.5 text-center leading-tight whitespace-normal")}>
          <ChalkboardTeacherIcon aria-hidden="true" size={20} weight="duotone" className="shrink-0 text-brand" />
          {l.demo}
          <ArrowRightIcon
            aria-hidden="true"
            size={16}
            weight="bold"
            className="shrink-0 transition-transform duration-300 ease-(--ease-spring) group-hover:translate-x-0.5"
          />
        </Link>
        <p className="mt-3 text-center text-[13px] leading-snug text-ink-3">{l.demoNote}</p>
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
