"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { boardDictionaries, type BoardDictionary } from "./index";

const Ctx = createContext<{ t: BoardDictionary; locale: Locale }>({ t: boardDictionaries.uz, locale: "uz" });

export function BoardI18n({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <Ctx.Provider value={{ t: boardDictionaries[locale], locale }}>{children}</Ctx.Provider>;
}

export const useT = () => useContext(Ctx).t;
export const useLocale = () => useContext(Ctx).locale;

/** "{n}-gon" style templates. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ""));
