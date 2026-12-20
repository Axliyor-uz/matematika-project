import { locales } from "@/i18n/config";
import { dictionaryFor } from "@/i18n/server";
import type { AllLabels } from "./meta";

/** The section's labels in every language, for the in-page language switch. Server-only. */
export const allMilliyLabels = () =>
  Object.fromEntries(locales.map((l) => [l, dictionaryFor(l).teacher.milliy])) as AllLabels;
