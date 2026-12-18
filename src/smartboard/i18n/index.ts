import type { Locale } from "@/i18n/config";
import en, { type BoardDictionary } from "./en";
import ru from "./ru";
import uz from "./uz";

export type { BoardDictionary };
export const boardDictionaries: Record<Locale, BoardDictionary> = { uz, ru, en };
