/* School: grades 1–11 of the Uzbek general education system. */
export const grades = Array.from({ length: 11 }, (_, i) => i + 1);

/** Grade range, used only for card colour: 1–4, 5–9, 10–11. */
export type Band = "primary" | "lower" | "upper";

export const bandOf = (grade: number): Band =>
  grade <= 4 ? "primary" : grade <= 9 ? "lower" : "upper";

export const gradeLabel = (template: string, n: number) =>
  template.replace("{n}", String(n));
