/** Every language with a dictionary. Russian and English are kept, translated, for later. */
export const locales = ["uz", "ru", "en"] as const;

export type Locale = (typeof locales)[number];

/** Languages the site serves right now. To launch one, add it here. */
export const activeLocales: readonly Locale[] = ["uz"];

export const defaultLocale: Locale = "uz";

export const LOCALE_COOKIE = "NEXT_LOCALE";

/** A language the site serves now (an `activeLocales` entry). */
export const hasLocale = (value: string): value is Locale =>
  (activeLocales as readonly string[]).includes(value);

/** A language that has a dictionary, served or not. */
export const isKnownLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

export const localeNames: Record<Locale, { short: string; native: string }> = {
  uz: { short: "UZ", native: "Oʻzbekcha" },
  ru: { short: "RU", native: "Русский" },
  en: { short: "EN", native: "English" },
};

/** A string translated into every supported locale. */
export type Localized = Record<Locale, string>;
