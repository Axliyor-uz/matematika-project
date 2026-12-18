import type { Band } from "@/content/education";

/** Band colour marks for grade groups (same families the grade pages use). */
export const bandMark: Record<Band, string> = {
  primary: "bg-kinder",
  lower: "bg-brand",
  upper: "bg-uni",
};

/** "{n}-sinf" → "sinf", "{n} класс" → "класс", "Grade {n}" → "Grade". */
export const unitOf = (label: string, n: number) =>
  label.replace(String(n), "").replace(/^[-\s]+|[-\s]+$/g, "");
