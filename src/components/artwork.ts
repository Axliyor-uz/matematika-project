import "server-only";
import { getIconData } from "@iconify/utils";
import type { IconifyIcon, IconifyJSON } from "@iconify/types";
// Microsoft Fluent UI System Color Icons (MIT) — the colour icons of Microsoft 365.
// Server-only: the JSON never reaches the browser, only the few SVGs we render.
import fluentColor from "@iconify-json/fluent-color/icons.json";
import type { Level } from "@/content/education";

const icon = (name: string): IconifyIcon => {
  const data = getIconData(fluentColor as IconifyJSON, name);
  if (!data) throw new Error(`Missing icon: fluent-color:${name}`);
  return data;
};

/** Card artwork: a main icon tile, two smaller tiles behind it, panel colour and hover accent. */
export type Art = { main: IconifyIcon; a: IconifyIcon; b: IconifyIcon; bg: string; accent: string };

const warm = { bg: "bg-linear-to-br from-kinder-soft to-[#fff8e8]", accent: "group-hover:bg-kinder group-focus-visible:bg-kinder" };
const green = { bg: "bg-linear-to-br from-school-soft to-[#f3faf5]", accent: "group-hover:bg-school group-focus-visible:bg-school" };
const blue = { bg: "bg-linear-to-br from-uni-soft to-[#f4f7fc]", accent: "group-hover:bg-uni group-focus-visible:bg-uni" };

/** Home page: one card per level of education. */
export const levelArt: Record<Level, Art> = {
  kindergarten: { main: icon("puzzle-piece-48"), a: icon("paint-brush-32"), b: icon("star-32"), ...warm },
  school: { main: icon("book-open-lightbulb-32"), a: icon("notebook-32"), b: icon("data-pie-32"), ...green },
  university: { main: icon("library-32"), a: icon("data-trending-32"), b: icon("certificate-32"), ...blue },
};

/** Topic hub: textbook lesson, workbook, games. */
export const topicHubArt = {
  book: { main: icon("book-open-48"), a: icon("lightbulb-32"), b: icon("bookmark-32"), ...green },
  workbook: { main: icon("clipboard-text-edit-32"), a: icon("edit-32"), b: icon("checkmark-circle-32"), ...warm },
  games: { main: icon("trophy-48"), a: icon("star-32"), b: icon("puzzle-piece-32"), ...blue },
} satisfies Record<string, Art>;

const pink = { bg: "bg-linear-to-br from-book-pink to-[#fdf1f7]", accent: "group-hover:bg-book-pink-ink group-focus-visible:bg-book-pink-ink" };

/** Games list of a topic: one card per game. */
export const gameArt = {
  blocks: { main: icon("apps-48"), a: icon("number-symbol-square-32"), b: icon("add-starburst-32"), ...green },
  star: { main: icon("star-48"), a: icon("question-circle-32"), b: icon("lightbulb-32"), ...warm },
  show: { main: icon("trophy-48"), a: icon("clock-alarm-32"), b: icon("megaphone-loud-32"), ...blue },
  delivery: { main: icon("briefcase-48"), a: icon("pin-32"), b: icon("flag-32"), ...green },
  memory: { main: icon("puzzle-piece-48"), a: icon("apps-32"), b: icon("search-sparkle-32"), ...pink },
  balloons: { main: icon("add-starburst-48"), a: icon("heart-32"), b: icon("weather-sunny-low-48"), ...warm },
  detective: { main: icon("search-sparkle-48"), a: icon("checkmark-circle-32"), b: icon("dismiss-circle-32"), ...blue },
  // Grade 1 picture games
  find: { main: icon("search-sparkle-48"), a: icon("star-32"), b: icon("lightbulb-32"), ...warm },
  odd: { main: icon("question-circle-48"), a: icon("dismiss-circle-32"), b: icon("checkmark-circle-32"), ...pink },
  next: { main: icon("data-trending-48"), a: icon("arrow-square-32"), b: icon("star-32"), ...green },
  sort: { main: icon("apps-48"), a: icon("food-32"), b: icon("checkmark-circle-32"), ...blue },
  count: { main: icon("food-48"), a: icon("number-symbol-square-32"), b: icon("add-circle-32"), ...warm },
  pairs: { main: icon("puzzle-piece-48"), a: icon("apps-32"), b: icon("heart-32"), ...pink },
  path: { main: icon("pin-48"), a: icon("arrow-square-32"), b: icon("flag-32"), ...green },
} satisfies Record<string, Art>;
