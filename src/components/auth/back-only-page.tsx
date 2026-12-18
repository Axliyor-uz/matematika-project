import Link from "next/link";
import { ArrowLeftIcon } from "@phosphor-icons/react/ssr";
import { getDictionary, getLocale } from "@/i18n/server";
import { routes } from "@/lib/routes";

/** A role area that is not built yet: only a way back to the role choice. */
export async function BackOnlyPage() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);

  return (
    <main id="main" className="grid flex-1 place-items-center p-6">
      <Link
        href={routes.signup(locale)}
        className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-surface pr-6 pl-5 text-[15px] font-semibold text-ink shadow-card ring-1 ring-line-strong transition-colors hover:bg-sunken"
      >
        <ArrowLeftIcon
          size={18}
          weight="bold"
          className="transition-transform duration-300 ease-(--ease-spring) group-hover:-translate-x-0.5"
        />
        {t.auth.back}
      </Link>
    </main>
  );
}
