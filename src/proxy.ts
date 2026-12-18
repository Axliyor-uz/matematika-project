import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, hasLocale, isKnownLocale, LOCALE_COOKIE } from "@/i18n/config";

/**
 * Every page lives under a locale prefix (/uz).
 * - No prefix: redirect to the saved language (cookie) if it is served, else Uzbek.
 * - A language that is not served yet (/ru, /en): redirect to the same page in Uzbek.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1] ?? "";

  if (hasLocale(first)) return;

  if (isKnownLocale(first)) {
    request.nextUrl.pathname = `/${defaultLocale}${pathname.slice(first.length + 1)}`;
    return NextResponse.redirect(request.nextUrl);
  }

  const saved = request.cookies.get(LOCALE_COOKIE)?.value ?? "";
  const locale = hasLocale(saved) ? saved : defaultLocale;

  request.nextUrl.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // Skip Next internals, API routes and any file with an extension (assets).
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
