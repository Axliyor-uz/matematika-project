import type { Localized } from "@/i18n/config";

/**
 * Table of contents per grade, following the state textbook.
 * `page` is the textbook page number. `kind` marks the special review /
 * problem-task sections so they can be styled differently from lessons.
 */
export type Lesson = {
  title: Localized;
  page: number;
  kind?: "review" | "problem";
  /** URL segment of the topic page, e.g. /uz/school/5/recall-100000 */
  slug?: string;
  /** What the topic is about, when the title alone is generic ("Eslang"). */
  subtitle?: Localized;
};
export type Chapter = { title: Localized; page: number; lessons: Lesson[] };

const review = (page: number, slug?: string, subtitle?: Localized): Lesson => ({
  title: { uz: "Eslang", ru: "Вспомните", en: "Recall" },
  page,
  slug,
  subtitle,
  kind: "review",
});

const problem = (page: number, slug: string, subtitle: Localized): Lesson => ({
  slug,
  subtitle,
  title: {
    uz: "Oʻylab koʻring. Muammoli topshiriq",
    ru: "Подумайте. Проблемная задача",
    en: "Think it over. Problem task",
  },
  page,
  kind: "problem",
});

const wordProblems = (page: number, slug: string, subtitle: Localized): Lesson => ({
  slug,
  subtitle,
  title: { uz: "Matnli masalalar", ru: "Текстовые задачи", en: "Word problems" },
  page,
});

export const gradeTopics: Partial<Record<number, Chapter[]>> = {
  // "Matematika", 1-sinf, I qism (I. V. Repyova) — darslar 1–5.
  1: [
    {
      title: { uz: "I qism", ru: "Часть I", en: "Part I" },
      page: 4,
      lessons: [
        { title: { uz: "Predmetlarning xossalari", ru: "Свойства предметов", en: "Properties of objects" }, page: 4, slug: "object-properties" },
        { title: { uz: "Oʻxshashlik va farq", ru: "Сходство и различие", en: "Similarity and difference" }, page: 6, slug: "similarity-difference" },
        { title: { uz: "Predmetlarning joylashishi", ru: "Расположение предметов", en: "Position of objects" }, page: 8, slug: "object-positions" },
        { title: { uz: "Predmetlar sanogʻi", ru: "Счёт предметов", en: "Counting objects" }, page: 10, slug: "counting-objects" },
        { title: { uz: "Yassi va hajmli shakllar", ru: "Плоские и объёмные фигуры", en: "Flat and solid shapes" }, page: 12, slug: "flat-solid-shapes" },
      ],
    },
  ],
  5: [
    {
      title: { uz: "Natural sonlar", ru: "Натуральные числа", en: "Natural numbers" },
      page: 1,
      lessons: [
        review(2, "recall-100000", { uz: "100 000 gacha boʻlgan sonlar", ru: "Числа до 100 000", en: "Numbers up to 100,000" }),
        { title: { uz: "1 milliongacha boʻlgan sonlar", ru: "Числа до 1 миллиона", en: "Numbers up to 1 million" }, page: 4, slug: "numbers-1-million" },
        { title: { uz: "10 milliongacha boʻlgan sonlar", ru: "Числа до 10 миллионов", en: "Numbers up to 10 million" }, page: 8, slug: "numbers-10-million" },
        problem(12, "problem-natural-numbers", { uz: "Natural sonlar", ru: "Натуральные числа", en: "Natural numbers" }),
      ],
    },
    {
      title: { uz: "Sonlar ustida toʻrt amal", ru: "Четыре действия над числами", en: "Four operations on numbers" },
      page: 13,
      lessons: [
        { title: { uz: "Sonni 10, 100 va 1000 ga koʻpaytirish", ru: "Умножение числа на 10, 100 и 1000", en: "Multiplying by 10, 100 and 1000" }, page: 14, slug: "multiply-by-10-100-1000" },
        { title: { uz: "Sonni oʻnlik, yuzlik va mingliklarga koʻpaytirish", ru: "Умножение числа на десятки, сотни и тысячи", en: "Multiplying by tens, hundreds and thousands" }, page: 19, slug: "multiply-by-round-numbers" },
        { title: { uz: "Sonni 10, 100 va 1000 ga boʻlish", ru: "Деление числа на 10, 100 и 1000", en: "Dividing by 10, 100 and 1000" }, page: 21, slug: "divide-by-10-100-1000" },
        { title: { uz: "Sonni oʻnlik, yuzlik va mingliklarga boʻlish", ru: "Деление числа на десятки, сотни и тысячи", en: "Dividing by tens, hundreds and thousands" }, page: 26, slug: "divide-by-round-numbers" },
        { title: { uz: "Qavssiz ifodalarda amallarni bajarish tartibi", ru: "Порядок действий в выражениях без скобок", en: "Order of operations without brackets" }, page: 29, slug: "order-without-brackets" },
        { title: { uz: "Qavsli ifodalarda amallarni bajarish tartibi", ru: "Порядок действий в выражениях со скобками", en: "Order of operations with brackets" }, page: 37, slug: "order-with-brackets" },
        wordProblems(39, "word-problems-operations", { uz: "Sonlar ustida toʻrt amal", ru: "Четыре действия над числами", en: "Four operations on numbers" }),
        problem(44, "problem-operations", { uz: "Sonlar ustida toʻrt amal", ru: "Четыре действия над числами", en: "Four operations on numbers" }),
      ],
    },
    {
      title: { uz: "Oddiy kasrlar", ru: "Обыкновенные дроби", en: "Common fractions" },
      page: 45,
      lessons: [
        { title: { uz: "Sonlarni boʻlishni kasr koʻrinishida ifodalash", ru: "Запись деления чисел в виде дроби", en: "Writing division as a fraction" }, page: 46, slug: "division-as-fraction" },
        { title: { uz: "Oddiy kasrni oʻnli kasrga aylantirish", ru: "Перевод обыкновенной дроби в десятичную", en: "Converting a common fraction to a decimal" }, page: 52, slug: "fraction-to-decimal" },
        review(56, "recall-fractions", { uz: "Kasrlar va oʻnli kasrlar", ru: "Дроби и десятичные дроби", en: "Fractions and decimals" }),
        { title: { uz: "Aralash sonlarni qoʻshish va ayirish", ru: "Сложение и вычитание смешанных чисел", en: "Adding and subtracting mixed numbers" }, page: 58, slug: "mixed-numbers-add-subtract" },
        review(64, "recall-mixed-numbers", { uz: "Aralash sonlar", ru: "Смешанные числа", en: "Mixed numbers" }),
        { title: { uz: "Toʻgʻri kasrni natural songa koʻpaytirish", ru: "Умножение правильной дроби на натуральное число", en: "Multiplying a proper fraction by a natural number" }, page: 65, slug: "proper-fraction-times-natural" },
        { title: { uz: "Notoʻgʻri kasrni natural songa koʻpaytirish", ru: "Умножение неправильной дроби на натуральное число", en: "Multiplying an improper fraction by a natural number" }, page: 69, slug: "improper-fraction-times-natural" },
        { title: { uz: "Ikkita toʻgʻri kasrni koʻpaytirish", ru: "Умножение двух правильных дробей", en: "Multiplying two proper fractions" }, page: 70, slug: "proper-times-proper" },
        { title: { uz: "Toʻgʻri va notoʻgʻri kasrlarni koʻpaytirish", ru: "Умножение правильной и неправильной дробей", en: "Multiplying proper and improper fractions" }, page: 75, slug: "proper-times-improper" },
        { title: { uz: "Ikkita notoʻgʻri kasrni koʻpaytirish", ru: "Умножение двух неправильных дробей", en: "Multiplying two improper fractions" }, page: 76, slug: "improper-times-improper" },
        { title: { uz: "Aralash sonlarni natural songa koʻpaytirish", ru: "Умножение смешанного числа на натуральное число", en: "Multiplying a mixed number by a natural number" }, page: 79, slug: "mixed-number-times-natural" },
        { title: { uz: "Qolgan qismning qismi", ru: "Часть от оставшейся части", en: "A part of the remainder" }, page: 82, slug: "part-of-remainder" },
        wordProblems(83, "word-problems-fractions", { uz: "Oddiy kasrlar", ru: "Обыкновенные дроби", en: "Common fractions" }),
        problem(88, "problem-fractions", { uz: "Oddiy kasrlar", ru: "Обыкновенные дроби", en: "Common fractions" }),
      ],
    },
  ],
};

export const gradesWithTopics = Object.keys(gradeTopics).map(Number);

/** A topic of a grade by its URL slug. */
export const findTopic = (grade: number, slug: string) =>
  gradeTopics[grade]?.flatMap((c) => c.lessons).find((l) => l.slug === slug);
