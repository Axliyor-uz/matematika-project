import type { Locale } from "@/i18n/config";
import { context, int, pick, shuffle, unique, type Ctx, type Level } from "../core";
import {
  capital, colorNames, flats, isSolid, name, ordinals, shape, shapeGenitive, shapeNames, solids, thing,
  type Color, type Dir, type Flat, type Pic, type Shape, type Solid, type Thing,
} from "./pic";

/*
 * Grade 1 games: picture games for children who are only starting to read.
 * Each topic of the textbook offers the games that suit it; every game is
 * one simple action (tap, sort, count, find a pair). Rounds get harder.
 */

/** Tap the right picture: "Find…", "Which is the odd one?", "What comes next?". */
export type PickRound = {
  say: string;
  /** A row to continue, shown above the choices with "?" at its end. */
  row?: Pic[];
  options: Pic[];
  answer: number;
  /** "row": one line (left and right matter) · "column": one under another · "grid": 2 × 2. */
  layout?: "row" | "column" | "grid";
  /** Words at the two ends of a row, e.g. "left" … "right". */
  ends?: [string, string];
  /** Said after the right answer. */
  why?: string;
};

export type Bin = { label: string; pic?: Pic; place?: "left" | "right" | "top" | "bottom" };
/** Put every picture into its basket. */
export type SortRound = { say: string; bins: Bin[]; items: { pic: Pic; bin: number }[] };

/** Count the pictures like `icon` in the scene. */
export type CountRound = { say: string; icon: Pic; scene: { pic: Pic; target: boolean }[]; answer: number };

export const g1GameIds = ["find", "odd", "next", "sort", "count", "pairs"] as const;
export type G1Game = (typeof g1GameIds)[number];

export type G1Deck =
  | { game: "find" | "odd" | "next"; rounds: PickRound[] }
  | { game: "sort"; rounds: SortRound[] }
  | { game: "count"; rounds: CountRound[] }
  | { game: "pairs"; pairs: [Pic, Pic][] };

type Topic = {
  find?: (c: Ctx) => PickRound;
  odd?: (c: Ctx) => PickRound;
  next?: (c: Ctx) => PickRound;
  sort?: (c: Ctx) => SortRound;
  count?: (c: Ctx) => CountRound;
  pairs?: (c: Ctx) => [Pic, Pic][];
};

type Words = [string, string, string];

/* ---- helpers ---- */

const take = <T,>(list: readonly T[], n: number) => shuffle(list).slice(0, n);
const options = (right: Pic, others: Pic[]) => {
  const all = shuffle([right, ...others]);
  return { options: all, answer: all.indexOf(right) };
};
const say = (c: Ctx, w: Words) => c.t(...w);
const S = (c: Ctx, s: Shape) => name(c, shapeNames[s]);
const C = (c: Ctx, color: Color) => name(c, colorNames[color]);

const paints: Color[] = ["red", "blue", "green", "yellow", "purple"];
const plainFlats: Flat[] = ["circle", "square", "triangle", "rectangle", "rhombus", "oval"];
const everyday: Thing[] = ["apple", "pear", "tangerine", "ball", "balloon", "tulip", "doll", "fish", "mushroom", "lemon"];

/** A row of `len` pictures repeating `unit` (indices into `el`), and what comes next. */
function pattern(text: string, el: Pic[], unit: number[], len: number): PickRound {
  const row = Array.from({ length: len }, (_, i) => el[unit[i % unit.length]]);
  const right = el[unit[len % unit.length]];
  return { say: text, row, ...options(right, el.filter((e) => e !== right)) };
}

/* ---- 1-dars. Predmetlarning xossalari: shakli, rangi, oʻlchami ---- */

const sizeWords: Record<"big" | "small", Words> = { big: ["katta", "большой", "big"], small: ["kichik", "маленький", "small"] };

const properties: Topic = {
  find: (c) => {
    const [s, s2, s3, s4] = take(plainFlats, 4);
    if (c.level === 1) {
      return {
        say: c.t(`${capital(S(c, s))}ni toping.`, `Где ${S(c, s)}?`, `Find the ${S(c, s)}.`),
        ...options(shape(s, pick(paints)), [s2, s3, s4].map((x) => shape(x, pick(paints)))),
      };
    }
    const [color, other] = take(paints, 2);
    const big = c.level === 2 || Math.random() < 0.5;
    const scale = (b: boolean) => (b ? 1 : 0.55);
    const others = [shape(s, other, scale(big)), shape(s2, color, scale(big)), c.level === 3 ? shape(s, color, scale(!big)) : shape(s3, other)];
    const words = (k: number) => [c.level === 3 ? sizeWords[big ? "big" : "small"][k] : "", colorNames[color][k], shapeNames[s][k]].filter(Boolean).join(" ");
    return {
      say: c.t(`${capital(words(0))}ni toping.`, `Где ${words(1)}?`, `Find the ${words(2)}.`),
      ...options(shape(s, color, scale(big)), others),
    };
  },
  odd: (c) => {
    const by = pick<"shape" | "color" | "size">(c.level === 1 ? ["shape", "color"] : ["shape", "color", "size"]);
    const [s, s2] = take(plainFlats, 2);
    const [color, color2] = take(paints, 2);
    // From level 3 the others differ too (in something else), so look carefully.
    const noise = c.level === 3;
    const cols = take(paints, 4);
    const shs = take(plainFlats, 4);
    const make = (i: number, odd: boolean): Pic =>
      shape(
        by === "shape" ? (odd ? s2 : s) : noise && by === "color" ? shs[i] : s,
        by === "color" ? (odd ? color2 : color) : noise ? cols[i] : color,
        by === "size" && odd ? 0.5 : 1,
      );
    const why: Record<typeof by, Words> = {
      shape: ["U shakli bilan farq qiladi.", "Она отличается формой.", "It differs in shape."],
      color: ["U rangi bilan farq qiladi.", "Она отличается цветом.", "It differs in colour."],
      size: ["U oʻlchami bilan farq qiladi.", "Она отличается размером.", "It differs in size."],
    };
    return {
      say: c.t("Ortiqcha shaklni toping.", "Найдите лишнюю фигуру.", "Find the odd shape."),
      ...options(make(3, true), [0, 1, 2].map((i) => make(i, false))),
      layout: "grid",
      why: say(c, why[by]),
    };
  },
  next: (c) => {
    const unit = pick(c.by([[0, 1]], [[0, 0, 1], [0, 1, 1]], [[0, 1, 2], [0, 0, 1, 1]]));
    const shs = take(plainFlats, 3);
    const cols = take(paints, 3);
    const vary = pick(["shape", "color", "both"] as const);
    const el = [0, 1, 2].map((i) => shape(vary === "color" ? shs[0] : shs[i], vary === "shape" ? cols[0] : cols[i]));
    return pattern(c.t("Davom ettiring: navbatdagi shakl qaysi?", "Продолжите: какая фигура следующая?", "Continue: which shape comes next?"), el, unit, c.by(5, 6, 7));
  },
  sort: (c) => {
    const half = (n: number) => shuffle(Array.from({ length: n }, (_, i) => i % 2));
    if (c.level === 1) {
      const [a, b] = take(paints, 2);
      return {
        say: c.t("Rangi boʻyicha saralang.", "Разложите по цвету.", "Sort by colour."),
        bins: [a, b].map((x) => ({ label: capital(C(c, x)), pic: shape("circle", x) })),
        items: half(6).map((bin) => ({ pic: shape(pick(plainFlats), bin ? b : a), bin })),
      };
    }
    if (c.level === 2) {
      const [a, b] = take(plainFlats, 2);
      return {
        say: c.t("Shakli boʻyicha saralang.", "Разложите по форме.", "Sort by shape."),
        bins: [a, b].map((x) => ({ label: capital(S(c, x)), pic: shape(x, "none") })),
        items: half(6).map((bin) => ({ pic: shape(bin ? b : a, pick(paints)), bin })),
      };
    }
    return {
      say: c.t("Oʻlchami boʻyicha saralang.", "Разложите по размеру.", "Sort by size."),
      bins: [
        { label: c.t("Katta", "Большие", "Big"), pic: shape("circle", "none", 1) },
        { label: c.t("Kichik", "Маленькие", "Small"), pic: shape("circle", "none", 0.5) },
      ],
      items: half(6).map((bin) => ({ pic: shape(pick(plainFlats), pick(paints), bin ? 0.5 : 1), bin })),
    };
  },
};

/* ---- 2-dars. Oʻxshashlik va farq: baland – past, keng – tor, uzun – qisqa, katta – kichik ---- */

type Measure = { pic: (v: number, t: Thing) => Pic; layout?: PickRound["layout"]; more: Words; most: Words; less: Words; least: Words };

const measures: Measure[] = [
  {
    pic: (v) => ({ kind: "tower", height: v, width: 0.45, color: "orange" }),
    more: ["Qaysi minora balandroq?", "Какая башня выше?", "Which tower is taller?"],
    most: ["Eng baland minorani toping.", "Где самая высокая башня?", "Find the tallest tower."],
    less: ["Qaysi minora pastroq?", "Какая башня ниже?", "Which tower is lower?"],
    least: ["Eng past minorani toping.", "Где самая низкая башня?", "Find the lowest tower."],
  },
  {
    pic: (v) => ({ kind: "tower", height: 0.6, width: v, color: "blue" }),
    more: ["Qaysi minora kengroq?", "Какая башня шире?", "Which tower is wider?"],
    most: ["Eng keng minorani toping.", "Где самая широкая башня?", "Find the widest tower."],
    less: ["Qaysi minora torroq?", "Какая башня уже?", "Which tower is narrower?"],
    least: ["Eng tor minorani toping.", "Где самая узкая башня?", "Find the narrowest tower."],
  },
  {
    pic: (v) => ({ kind: "ribbon", length: v, width: 0.35, color: "red" }),
    layout: "column",
    more: ["Qaysi tasma uzunroq?", "Какая лента длиннее?", "Which ribbon is longer?"],
    most: ["Eng uzun tasmani toping.", "Где самая длинная лента?", "Find the longest ribbon."],
    less: ["Qaysi tasma qisqaroq?", "Какая лента короче?", "Which ribbon is shorter?"],
    least: ["Eng qisqa tasmani toping.", "Где самая короткая лента?", "Find the shortest ribbon."],
  },
  {
    pic: (v) => ({ kind: "ribbon", length: 0.9, width: v, color: "yellow" }),
    layout: "column",
    more: ["Qaysi yoʻl kengroq?", "Какая дорога шире?", "Which road is wider?"],
    most: ["Eng keng yoʻlni toping.", "Где самая широкая дорога?", "Find the widest road."],
    less: ["Qaysi yoʻl torroq?", "Какая дорога уже?", "Which road is narrower?"],
    least: ["Eng tor yoʻlni toping.", "Где самая узкая дорога?", "Find the narrowest road."],
  },
  {
    pic: (v) => ({ kind: "tree", height: v }),
    more: ["Qaysi daraxt balandroq?", "Какое дерево выше?", "Which tree is taller?"],
    most: ["Eng baland daraxtni toping.", "Где самое высокое дерево?", "Find the tallest tree."],
    less: ["Qaysi daraxt pastroq?", "Какое дерево ниже?", "Which tree is lower?"],
    least: ["Eng past daraxtni toping.", "Где самое низкое дерево?", "Find the lowest tree."],
  },
  {
    pic: (v, t) => thing(t, 0.35 + v * 0.65),
    more: ["Qaysi biri kattaroq?", "Какой предмет больше?", "Which one is bigger?"],
    most: ["Eng kattasini toping.", "Где самый большой предмет?", "Find the biggest one."],
    less: ["Qaysi biri kichikroq?", "Какой предмет меньше?", "Which one is smaller?"],
    least: ["Eng kichigini toping.", "Где самый маленький предмет?", "Find the smallest one."],
  },
];

const ladder = [0.1, 0.3, 0.5, 0.7, 0.9];

const similarity: Topic = {
  find: (c) => {
    const m = pick(measures);
    const values = c.level === 1 ? shuffle(pick([[0.1, 0.7], [0.3, 0.9], [0.1, 0.9]])) : take(ladder, c.by(2, 3, 4));
    const t = pick(everyday);
    const up = Math.random() < 0.5;
    const target = up ? Math.max(...values) : Math.min(...values);
    const text = values.length === 2 ? (up ? m.more : m.less) : up ? m.most : m.least;
    const pics = values.map((v) => m.pic(v, t));
    return { say: say(c, text), options: pics, answer: values.indexOf(target), layout: m.layout };
  },
  odd: (c) => {
    const [a, b] = take(everyday, 2);
    const kind = c.level === 1 ? "thing" : c.level === 2 ? pick(["thing", "size"] as const) : "size";
    const bigger = Math.random() < 0.5;
    const oddScale = kind === "thing" ? 0.7 : bigger ? (c.level === 3 ? 0.95 : 1) : c.level === 3 ? 0.45 : 0.35;
    const why: Words =
      kind === "thing"
        ? ["Bu — boshqa predmet.", "Это другой предмет.", "It is a different thing."]
        : bigger
          ? ["U boshqalaridan kattaroq.", "Он больше остальных.", "It is bigger than the others."]
          : ["U boshqalaridan kichikroq.", "Он меньше остальных.", "It is smaller than the others."];
    return {
      say: c.t("Qaysi biri boshqalariga oʻxshamaydi?", "Какой предмет не похож на другие?", "Which one is not like the others?"),
      ...options(thing(kind === "thing" ? b : a, oddScale), [0, 1, 2].map(() => thing(a, 0.7))),
      layout: "grid",
      why: say(c, why),
    };
  },
  next: (c) => {
    const t = pick(everyday);
    const el = [1, 0.62, 0.32].map((s) => thing(t, s));
    const unit = pick(c.by([[0, 1]], [[0, 0, 1], [0, 1, 1]], [[0, 1, 2], [2, 1, 0]]));
    return pattern(c.t("Davom ettiring: navbatdagi rasm qanday boʻladi?", "Продолжите: какой будет следующая картинка?", "Continue: what comes next?"), el, unit, c.by(6, 6, 7));
  },
  sort: (c) => {
    const half = shuffle(Array.from({ length: 6 }, (_, i) => i % 2));
    if (c.level === 1)
      return {
        say: c.t("Katta va kichik narsalarni ajrating.", "Разложите большие и маленькие предметы.", "Sort the big and the small things."),
        bins: [
          { label: c.t("Katta", "Большие", "Big"), pic: shape("circle", "none", 1) },
          { label: c.t("Kichik", "Маленькие", "Small"), pic: shape("circle", "none", 0.45) },
        ],
        items: half.map((bin) => ({ pic: thing(pick(everyday), bin ? 0.45 : 1), bin })),
      };
    if (c.level === 2)
      return {
        say: c.t("Baland va past minoralarni ajrating.", "Разложите высокие и низкие башни.", "Sort the tall and the low towers."),
        bins: [
          { label: c.t("Baland", "Высокие", "Tall"), pic: { kind: "tower", height: 1, width: 0.4, color: "orange" } },
          { label: c.t("Past", "Низкие", "Low"), pic: { kind: "tower", height: 0.2, width: 0.4, color: "orange" } },
        ],
        items: half.map((bin) => ({ pic: { kind: "tower", height: bin ? 0.1 + Math.random() * 0.25 : 0.8 + Math.random() * 0.2, width: Math.random(), color: pick(paints) }, bin })),
      };
    return {
      say: c.t("Uzun va qisqa tasmalarni ajrating.", "Разложите длинные и короткие ленты.", "Sort the long and the short ribbons."),
      bins: [
        { label: c.t("Uzun", "Длинные", "Long"), pic: { kind: "ribbon", length: 1, width: 0.4, color: "red" } },
        { label: c.t("Qisqa", "Короткие", "Short"), pic: { kind: "ribbon", length: 0.3, width: 0.4, color: "red" } },
      ],
      items: half.map((bin) => ({ pic: { kind: "ribbon", length: bin ? 0.2 + Math.random() * 0.2 : 0.85 + Math.random() * 0.15, width: Math.random(), color: pick(paints) }, bin })),
    };
  },
};

/* ---- 3-dars. Predmetlarning joylashishi: tepada, pastda, chapda, oʻngda ---- */

const refs = [
  { t: "ball", uz: "koptok", ruGen: "мяча", ruIns: "мячом", en: "ball" },
  { t: "apple", uz: "olma", ruGen: "яблока", ruIns: "яблоком", en: "apple" },
  { t: "gift", uz: "sovgʻa", ruGen: "подарка", ruIns: "подарком", en: "gift" },
] as const;
const fillers: Thing[] = ["pear", "tangerine", "mushroom", "balloon", "fish", "egg", "tulip", "pencil", "cherries", "lemon"];

const dirWords: Record<Dir, Words> = {
  left: ["chap", "влево", "left"],
  right: ["oʻng", "вправо", "right"],
  up: ["tepa", "вверх", "up"],
  down: ["past", "вниз", "down"],
};

const positions: Topic = {
  find: (c) => {
    const r = pick(refs);
    const [x, y, z, w] = take(fillers, 4);
    const R = capital(r.uz);
    if (c.level === 1) {
      const left = Math.random() < 0.5;
      return {
        say: left
          ? c.t(`${R}ning chap tomonida nima bor?`, `Что находится слева от ${r.ruGen}?`, `What is to the left of the ${r.en}?`)
          : c.t(`${R}ning oʻng tomonida nima bor?`, `Что находится справа от ${r.ruGen}?`, `What is to the right of the ${r.en}?`),
        options: [thing(x), thing(r.t), thing(y)],
        answer: left ? 0 : 2,
        layout: "row",
      };
    }
    if (c.level === 2) {
      if (Math.random() < 0.5) {
        const up = Math.random() < 0.5;
        return {
          say: up
            ? c.t(`${R}ning tepasida nima bor?`, `Что находится над ${r.ruIns}?`, `What is above the ${r.en}?`)
            : c.t(`${R}ning pastida nima bor?`, `Что находится под ${r.ruIns}?`, `What is below the ${r.en}?`),
          options: [thing(x), thing(r.t), thing(y)],
          answer: up ? 0 : 2,
          layout: "column",
        };
      }
      const fromLeft = Math.random() < 0.5;
      const row = [x, y, z, w].map((t) => thing(t));
      return {
        say: fromLeft
          ? c.t("Chapdan birinchi narsani toping.", "Найдите первый предмет слева.", "Find the first thing from the left.")
          : c.t("Oʻngdan birinchi narsani toping.", "Найдите первый предмет справа.", "Find the first thing from the right."),
        options: row,
        answer: fromLeft ? 0 : 3,
        layout: "row",
        ends: [c.t("chap", "слева", "left"), c.t("oʻng", "справа", "right")],
      };
    }
    const corner = int(0, 3);
    const corners: Words[] = [
      ["Tepada, chapda turgan narsani toping.", "Что находится вверху слева?", "What is at the top left?"],
      ["Tepada, oʻngda turgan narsani toping.", "Что находится вверху справа?", "What is at the top right?"],
      ["Pastda, chapda turgan narsani toping.", "Что находится внизу слева?", "What is at the bottom left?"],
      ["Pastda, oʻngda turgan narsani toping.", "Что находится внизу справа?", "What is at the bottom right?"],
    ];
    return { say: say(c, corners[corner]), options: [x, y, z, w].map((t) => thing(t)), answer: corner, layout: "grid" };
  },
  odd: (c) => {
    const [d, d2] = take<Dir>(c.level === 1 ? ["left", "right"] : ["left", "right", "up", "down"], 2);
    const [ru, en] = [dirWords[d2][1], dirWords[d2][2]];
    return {
      say: c.t("Ortiqcha strelkani toping.", "Найдите лишнюю стрелку.", "Find the odd arrow."),
      ...options({ kind: "arrow", dir: d2 }, [0, 1, 2].map(() => ({ kind: "arrow", dir: d }))),
      layout: "grid",
      why: c.t(`U ${dirWords[d2][0]} tomonni koʻrsatyapti.`, `Она показывает ${ru}.`, `It points ${en}.`),
    };
  },
  sort: (c) => {
    const ways = c.by<Dir[]>(["left", "right"], ["up", "down"], ["left", "right", "up", "down"]);
    const place = { left: "left", right: "right", up: "top", down: "bottom" } as const;
    const labels: Record<Dir, Words> = { left: ["Chapga", "Влево", "Left"], right: ["Oʻngga", "Вправо", "Right"], up: ["Tepaga", "Вверх", "Up"], down: ["Pastga", "Вниз", "Down"] };
    const count = c.by(6, 6, 8);
    return {
      say: c.t("Strelka qaysi tomonni koʻrsatyapti? Oʻsha tomondagi savatni bosing.", "Куда показывает стрелка? Нажмите на корзину с той стороны.", "Where does the arrow point? Tap the basket on that side."),
      bins: ways.map((w) => ({ label: say(c, labels[w]), place: place[w] })),
      items: shuffle(Array.from({ length: count }, (_, i) => i % ways.length)).map((bin) => ({ pic: { kind: "arrow", dir: ways[bin] }, bin })),
    };
  },
};

/* ---- 4-dars. Predmetlar sanogʻi: 1–9 ---- */

const countables: Thing[] = ["apple", "pear", "tangerine", "cherries", "lemon", "carrot", "potato", "cucumber", "eggplant", "mushroom", "balloon", "fish", "egg", "ball", "tulip"];

const counting: Topic = {
  count: (c) => {
    const [t, other] = take(countables, 2);
    const n = c.by(int(1, 5), int(4, 9), int(3, 8));
    const extra = c.level === 3 ? int(2, 4) : 0;
    return {
      say: c.level === 3
        ? c.t("Faqat shularni sanang:", "Посчитайте только такие:", "Count only these:")
        : c.t("Sanang: nechta?", "Посчитайте: сколько?", "Count: how many?"),
      icon: thing(t),
      scene: shuffle([...Array.from({ length: n }, () => ({ pic: thing(t), target: true })), ...Array.from({ length: extra }, () => ({ pic: thing(other), target: false }))]),
      answer: n,
    };
  },
  find: (c) => {
    const n = c.by(int(3, 5), int(5, 7), int(7, 9));
    const k = int(1, Math.min(n, c.by(3, 5, 9)));
    const fromLeft = c.level === 1 || Math.random() < 0.5;
    const ord = ordinals[k - 1];
    return {
      say: fromLeft
        ? c.t(`Chapdan ${ord[0]} vagonni toping.`, `Найдите ${ord[1]} вагон слева.`, `Find the ${ord[2]} car from the left.`)
        : c.t(`Oʻngdan ${ord[0]} vagonni toping.`, `Найдите ${ord[1]} вагон справа.`, `Find the ${ord[2]} car from the right.`),
      options: Array.from({ length: n }, () => ({ kind: "car", color: pick(paints) }) as Pic),
      answer: fromLeft ? k - 1 : n - k,
      layout: "row",
      ends: [c.t("chap", "слева", "left"), c.t("oʻng", "справа", "right")],
    };
  },
  next: (c) => {
    const down = c.level === 3 && Math.random() < 0.5;
    const start = down ? int(5, 9) : c.level === 1 ? 1 : int(1, 5);
    const row = [0, 1, 2, 3].map((i) => start + (down ? -i : i));
    const right = start + (down ? -4 : 4);
    // From level 3 the row is written in digits, the answers drawn as dots.
    const asPic = (n: number): Pic => (c.level === 3 ? { kind: "digit", n } : { kind: "dots", n });
    const wrong = [right - 1, right + 1, right + 2, right - 2].filter((n) => n >= 1 && n <= 9 && n !== right).slice(0, 2);
    return {
      say: c.t("Davom ettiring: navbatdagisi qaysi?", "Продолжите: что дальше?", "Continue: what comes next?"),
      row: row.map(asPic),
      ...options({ kind: "dots", n: right }, wrong.map((n) => ({ kind: "dots", n }))),
    };
  },
  pairs: () => take([1, 2, 3, 4, 5, 6, 7, 8, 9], 6).map((n) => [{ kind: "digit", n }, { kind: "dots", n }]),
};

/* ---- 5-dars. Yassi va hajmli shakllar ---- */

const shapedLike: Record<Solid, Thing[]> = {
  sphere: ["ball", "tangerine"],
  cube: ["die", "gift"],
  cuboid: ["brick", "box"],
  cylinder: ["can"],
  cone: ["iceCream"],
  pyramid: ["tent"],
};
const flatLike: Partial<Record<Flat, Thing[]>> = { circle: ["coin", "cookie"], square: ["window", "waffle"], triangle: ["warning", "pizza"] };
/** The solid that looks like a flat shape from the front. */
const twin: Partial<Record<Flat, Solid>> = { circle: "sphere", square: "cube", triangle: "cone", rectangle: "cuboid" };

const solidColor = () => pick<Color>(["red", "blue", "green", "yellow", "orange", "purple"]);

const flatSolid: Topic = {
  sort: (c) => {
    const n = c.by(5, 6, 7);
    return {
      say: c.t("Shakllarni yassi va hajmli shakllarga ajrating.", "Разделите фигуры на плоские и объёмные.", "Sort the shapes into flat and solid."),
      bins: [
        { label: c.t("Yassi shakllar", "Плоские фигуры", "Flat shapes"), pic: shape("rhombus", "green") },
        { label: c.t("Hajmli shakllar", "Объёмные фигуры", "Solid shapes"), pic: shape("pyramid", "orange") },
      ],
      items: shuffle(Array.from({ length: n }, (_, i) => i % 2)).map((bin) => ({ pic: shape(pick<Shape>(bin ? solids : flats), solidColor()), bin })),
    };
  },
  find: (c) => {
    if (c.level === 3) {
      const [s, ...rest] = take(solids, 4);
      return {
        say: c.t(`${capital(S(c, s))} shaklidagi narsani toping.`, `Что имеет форму ${shapeGenitive[s]}?`, `Which thing is shaped like a ${S(c, s)}?`),
        ...options(thing(pick(shapedLike[s])), rest.map((r) => thing(pick(shapedLike[r])))),
        layout: "grid",
      };
    }
    if (c.level === 1) {
      const [s, ...rest] = take(solids, 3);
      return { say: c.t(`${capital(S(c, s))}ni toping.`, `Где ${S(c, s)}?`, `Find the ${S(c, s)}.`), ...options(shape(s, solidColor()), rest.map((r) => shape(r, solidColor()))) };
    }
    // A solid next to the flat shape it looks like: a sphere and a circle, a cube and a square…
    const f = pick(Object.keys(twin) as Flat[]);
    const s = twin[f]!;
    const other = pick(solids.filter((x) => x !== s));
    const target = pick<Shape>([s, f]);
    const color = solidColor();
    const all = [shape(s, color), shape(f, color), shape(other, solidColor()), shape(pick(flats.filter((x) => x !== f)), solidColor())];
    const right = all[target === s ? 0 : 1];
    return {
      say: c.t(`${capital(S(c, target))}ni toping.`, `Где ${S(c, target)}?`, `Find the ${S(c, target)}.`),
      ...options(right, all.filter((p) => p !== right)),
      layout: "grid",
    };
  },
  odd: (c) => {
    const oddSolid = Math.random() < 0.5;
    const group = take<Shape>(oddSolid ? flats : solids, 3);
    // Level 3: the odd one looks like one of the others (a cube among squares).
    const lookAlike = c.level === 3 && oddSolid ? group.map((g) => twin[g as Flat]).find(Boolean) : undefined;
    const odd = lookAlike ?? pick<Shape>(oddSolid ? solids : flats);
    const color = c.level === 1 ? solidColor() : undefined;
    const why: Words = oddSolid
      ? ["U — hajmli shakl, qolganlari — yassi.", "Это объёмная фигура, а остальные — плоские.", "It is a solid shape; the others are flat."]
      : ["U — yassi shakl, qolganlari — hajmli.", "Это плоская фигура, а остальные — объёмные.", "It is a flat shape; the others are solid."];
    return {
      say: c.t("Ortiqcha shaklni toping.", "Найдите лишнюю фигуру.", "Find the odd shape."),
      ...options(shape(odd, color ?? solidColor()), group.map((g) => shape(g, color ?? solidColor()))),
      layout: "grid",
      why: say(c, why),
    };
  },
  pairs: () => {
    const pool: [Thing[], Shape][] = [
      ...(Object.entries(shapedLike) as [Solid, Thing[]][]).map(([s, t]): [Thing[], Shape] => [t, s]),
      ...(Object.entries(flatLike) as [Flat, Thing[]][]).map(([s, t]): [Thing[], Shape] => [t, s]),
    ];
    const solidsFirst = [...take(pool.filter(([, s]) => isSolid(s)), 4), ...take(pool.filter(([, s]) => !isSolid(s)), 2)];
    return solidsFirst.map(([t, s]): [Pic, Pic] => [thing(pick(t)), shape(s, solidColor())]);
  },
};

/* ---- the topics and their decks ---- */

const topics: Record<string, Topic> = {
  "object-properties": properties,
  "similarity-difference": similarity,
  "object-positions": positions,
  "counting-objects": counting,
  "flat-solid-shapes": flatSolid,
};

export const hasGrade1Games = (slug: string) => !!topics[slug];

/** The games a grade 1 topic offers. */
export const grade1Games = (slug: string) => g1GameIds.filter((g) => topics[slug]?.[g]);

const pickLevels: Level[] = [1, 1, 1, 2, 2, 2, 3, 3, 3, 3];
const countLevels: Level[] = [1, 1, 2, 2, 2, 3, 3, 3];
const same = (x: unknown) => [JSON.stringify(x)];

/** A fresh, random deck. Call from event handlers only. */
export function grade1Deck(game: G1Game, slug: string, locale: Locale): G1Deck {
  const topic = topics[slug];
  const at = (levels: Level[]) => (i: number) => context(locale, levels[i]);
  switch (game) {
    case "find":
    case "odd":
    case "next": {
      const make = topic[game]!;
      return { game, rounds: unique(pickLevels.length, (i) => make(at(pickLevels)(i)), same) };
    }
    case "sort":
      return { game, rounds: ([1, 2, 3] as Level[]).map((level) => topic.sort!(context(locale, level))) };
    case "count":
      return { game, rounds: unique(countLevels.length, (i) => topic.count!(at(countLevels)(i)), same) };
    case "pairs":
      return { game, pairs: topic.pairs!(context(locale)) };
  }
}
