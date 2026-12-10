import type { Ctx } from "../core";

/*
 * Pictures of the grade 1 lessons and games, as plain data (so a game deck
 * can be built, translated and shuffled before anything is drawn).
 * <Picture/> in components/lesson/picture.tsx draws them.
 */

/** Objects drawn as colour emoji. */
export const things = [
  "potato", "carrot", "cucumber", "eggplant",
  "apple", "pear", "tangerine", "cherries", "lemon", "melon", "watermelon",
  "seedling", "pie", "doll",
  "ball", "die", "gift", "brick", "box", "can", "iceCream", "tent",
  "pizza", "cheese", "warning", "cookie", "coin", "sun", "window", "notebook", "waffle",
  "girl", "boy", "balloon", "pencil", "egg", "mushroom", "tulip", "fish",
] as const;
export type Thing = (typeof things)[number];

export const colors = ["red", "blue", "green", "yellow", "orange", "purple"] as const;
export type Color = (typeof colors)[number];

export const flats = ["circle", "oval", "square", "rectangle", "triangle", "rhombus"] as const;
export const solids = ["sphere", "cube", "cuboid", "cylinder", "cone", "pyramid"] as const;
export type Flat = (typeof flats)[number];
export type Solid = (typeof solids)[number];
export type Shape = Flat | Solid;

export type Dir = "left" | "right" | "up" | "down";

/** `scale` (0–1) is the size inside the picture's box: big and small things are drawn in equal boxes. */
export type Pic =
  | { kind: "thing"; thing: Thing; scale?: number }
  /** Colour "none": an outline, not yet painted. */
  | { kind: "shape"; shape: Shape; color: Color | "none"; scale?: number }
  /** Tower (minora): height and width, 0–1. */
  | { kind: "tower"; height: number; width: number; color: Color }
  /** Ribbon or road (tasma): length and width, 0–1. */
  | { kind: "ribbon"; length: number; width: number; color: Color }
  | { kind: "tree"; height: number }
  | { kind: "arrow"; dir: Dir }
  /** 1–9 dots, placed like on a die. */
  | { kind: "dots"; n: number }
  | { kind: "digit"; n: number }
  /** Train car (vagon). */
  | { kind: "car"; color: Color };

export const thing = (t: Thing, scale?: number): Pic => ({ kind: "thing", thing: t, scale });
export const shape = (s: Shape, color: Color | "none", scale?: number): Pic => ({ kind: "shape", shape: s, color, scale });

export const isSolid = (s: Shape) => (solids as readonly string[]).includes(s);

type Words = [uz: string, ru: string, en: string];

export const shapeNames: Record<Shape, Words> = {
  circle: ["doira", "круг", "circle"],
  oval: ["oval", "овал", "oval"],
  square: ["kvadrat", "квадрат", "square"],
  rectangle: ["toʻgʻri toʻrtburchak", "прямоугольник", "rectangle"],
  triangle: ["uchburchak", "треугольник", "triangle"],
  rhombus: ["romb", "ромб", "rhombus"],
  sphere: ["shar", "шар", "sphere"],
  cube: ["kub", "куб", "cube"],
  cuboid: ["kuboid", "прямоугольный параллелепипед", "cuboid"],
  cylinder: ["silindr", "цилиндр", "cylinder"],
  cone: ["konus", "конус", "cone"],
  pyramid: ["piramida", "пирамида", "pyramid"],
};

/** Russian genitive, for «форму шара». */
export const shapeGenitive: Record<Solid, string> = {
  sphere: "шара",
  cube: "куба",
  cuboid: "параллелепипеда",
  cylinder: "цилиндра",
  cone: "конуса",
  pyramid: "пирамиды",
};

/** Colour names; Russian in the masculine (every flat shape is masculine in Russian). */
export const colorNames: Record<Color, Words> = {
  red: ["qizil", "красный", "red"],
  blue: ["koʻk", "синий", "blue"],
  green: ["yashil", "зелёный", "green"],
  yellow: ["sariq", "жёлтый", "yellow"],
  orange: ["toʻq sariq", "оранжевый", "orange"],
  purple: ["binafsha", "фиолетовый", "purple"],
};

export const name = (c: Ctx, w: Words) => c.t(...w);
export const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Ordinal numbers 1–9: uz "uchinchi", ru «третий», en "third". */
export const ordinals: Words[] = [
  ["birinchi", "первый", "first"],
  ["ikkinchi", "второй", "second"],
  ["uchinchi", "третий", "third"],
  ["toʻrtinchi", "четвёртый", "fourth"],
  ["beshinchi", "пятый", "fifth"],
  ["oltinchi", "шестой", "sixth"],
  ["yettinchi", "седьмой", "seventh"],
  ["sakkizinchi", "восьмой", "eighth"],
  ["toʻqqizinchi", "девятый", "ninth"],
];

/** Number words 1–9, as in the book's keywords. */
export const numberNames: Words[] = [
  ["bir", "один", "one"],
  ["ikki", "два", "two"],
  ["uch", "три", "three"],
  ["toʻrt", "четыре", "four"],
  ["besh", "пять", "five"],
  ["olti", "шесть", "six"],
  ["yetti", "семь", "seven"],
  ["sakkiz", "восемь", "eight"],
  ["toʻqqiz", "девять", "nine"],
];
