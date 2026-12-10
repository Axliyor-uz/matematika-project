"use client";

import type { Locale } from "@/i18n/config";
import type { LessonProps } from "@/lessons";
import { LessonPlayer, type LessonStep } from "@/components/lesson/lesson-player";
import { bookDeep } from "@/components/lesson/places";
import { Picture } from "@/components/lesson/picture";
import { ArrangeStep } from "@/components/lesson/steps/arrange-step";
import { TapStep } from "@/components/lesson/steps/tap-step";
import { thing, type Pic } from "@/games/grade-1/pic";
import { Missing, Ring } from "./figures";

/*
 * 1-sinf, I qism · 2-dars. Oʻxshashlik va farq (darslik, 6–7-betlar).
 * Tayanch soʻzlar: baland – past, keng – tor, uzun – qisqa, katta – kichik.
 */

const copy = {
  uz: {
    eyebrow: "2-dars",
    title: "Oʻxshashlik va farq",
    t1: {
      title: "Balandroq, pastroq, kengroq, torroq soʻzlaridan foydalanib, minoralarni taqqoslang.",
      hint: "Aytilgan minorani toping va bosing.",
      success: "Siz minoralarni balandligi va kengligi boʻyicha taqqosladingiz.",
      fail: "Minoralarni bir-biri bilan taqqoslang.",
      label: "Minora",
      asks: ["Eng baland minorani toping.", "Eng past minorani toping.", "Eng keng minorani toping.", "Eng tor minorani toping."],
    },
    t2: {
      title: "Uzunroq, qisqaroq, kengroq, torroq soʻzlaridan foydalanib, yoʻllarni taqqoslang.",
      hint: "Aytilgan yoʻlni toping va bosing.",
      success: "Siz yoʻllarni uzunligi va kengligi boʻyicha taqqosladingiz.",
      fail: "Yoʻllarni bir-biri bilan taqqoslang.",
      label: "Yoʻl",
      asks: ["Eng uzun yoʻlni toping.", "Eng qisqa yoʻlni toping.", "Eng keng yoʻlni toping."],
    },
    t3: {
      title: "Uzun tasmani, keng halqani va baland daraxtni toping.",
      hint: "Har bir juftlikdan aytilgan narsani bosing.",
      success: "Uzun tasma, keng halqa va baland daraxt topildi.",
      fail: "Juftlikdagi ikkita narsani taqqoslang.",
      labels: ["uzun tasma", "qisqa tasma", "tor halqa", "keng halqa", "past daraxt", "baland daraxt"],
      asks: ["Uzun tasmani toping.", "Keng halqani toping.", "Baland daraxtni toping."],
    },
    t4: {
      title: "Gullarni shunday joylashtiringki, natijada ular kichrayib borsin.",
      hint: "Eng katta guldan boshlab bosing.",
      success: "Gullar kattasidan kichigiga qarab kichrayib boryapti.",
      fail: "Qolgan gullar orasidan eng kattasini toping.",
      label: "Gul",
      first: "eng katta",
      last: "eng kichik",
    },
    t6: {
      title: "Navbatdagi qovun qanday boʻladi?",
      hint: "Qatordagi qovunlarga qarang.",
      ask: "Navbatdagi qovunni toping.",
      success: "Katta va kichik qovunlar navbat bilan keladi: navbatdagisi — kichik qovun.",
      fail: "Qovunlar qanday tartibda kelyapti: katta, kichik, katta…",
      options: ["kichik qovun", "katta qovun"],
    },
  },
  ru: {
    eyebrow: "Урок 2",
    title: "Сходство и различие",
    t1: {
      title: "Сравните башни, используя слова выше, ниже, шире, уже.",
      hint: "Найдите названную башню и нажмите на неё.",
      success: "Вы сравнили башни по высоте и ширине.",
      fail: "Сравните башни между собой.",
      label: "Башня",
      asks: ["Найдите самую высокую башню.", "Найдите самую низкую башню.", "Найдите самую широкую башню.", "Найдите самую узкую башню."],
    },
    t2: {
      title: "Сравните дороги, используя слова длиннее, короче, шире, уже.",
      hint: "Найдите названную дорогу и нажмите на неё.",
      success: "Вы сравнили дороги по длине и ширине.",
      fail: "Сравните дороги между собой.",
      label: "Дорога",
      asks: ["Найдите самую длинную дорогу.", "Найдите самую короткую дорогу.", "Найдите самую широкую дорогу."],
    },
    t3: {
      title: "Найдите длинную ленту, широкое кольцо и высокое дерево.",
      hint: "В каждой паре нажмите на то, что названо.",
      success: "Длинная лента, широкое кольцо и высокое дерево найдены.",
      fail: "Сравните два предмета в паре.",
      labels: ["длинная лента", "короткая лента", "узкое кольцо", "широкое кольцо", "низкое дерево", "высокое дерево"],
      asks: ["Найдите длинную ленту.", "Найдите широкое кольцо.", "Найдите высокое дерево."],
    },
    t4: {
      title: "Расположите цветы так, чтобы они становились всё меньше.",
      hint: "Начните с самого большого цветка.",
      success: "Цветы уменьшаются от самого большого к самому маленькому.",
      fail: "Найдите самый большой из оставшихся цветов.",
      label: "Цветок",
      first: "самый большой",
      last: "самый маленький",
    },
    t6: {
      title: "Какой будет следующая дыня?",
      hint: "Посмотрите на дыни в ряду.",
      ask: "Найдите следующую дыню.",
      success: "Большие и маленькие дыни чередуются: следующая — маленькая.",
      fail: "В каком порядке идут дыни: большая, маленькая, большая…",
      options: ["маленькая дыня", "большая дыня"],
    },
  },
  en: {
    eyebrow: "Lesson 2",
    title: "Similarity and difference",
    t1: {
      title: "Compare the towers using the words taller, lower, wider, narrower.",
      hint: "Find the tower that is named and tap it.",
      success: "You compared the towers by height and width.",
      fail: "Compare the towers with each other.",
      label: "Tower",
      asks: ["Find the tallest tower.", "Find the lowest tower.", "Find the widest tower.", "Find the narrowest tower."],
    },
    t2: {
      title: "Compare the roads using the words longer, shorter, wider, narrower.",
      hint: "Find the road that is named and tap it.",
      success: "You compared the roads by length and width.",
      fail: "Compare the roads with each other.",
      label: "Road",
      asks: ["Find the longest road.", "Find the shortest road.", "Find the widest road."],
    },
    t3: {
      title: "Find the long ribbon, the wide ring and the tall tree.",
      hint: "In each pair, tap the one that is named.",
      success: "The long ribbon, the wide ring and the tall tree are found.",
      fail: "Compare the two things in the pair.",
      labels: ["long ribbon", "short ribbon", "narrow ring", "wide ring", "low tree", "tall tree"],
      asks: ["Find the long ribbon.", "Find the wide ring.", "Find the tall tree."],
    },
    t4: {
      title: "Put the flowers in order so that they get smaller and smaller.",
      hint: "Start with the biggest flower.",
      success: "The flowers go from the biggest to the smallest.",
      fail: "Find the biggest of the flowers that are left.",
      label: "Flower",
      first: "biggest",
      last: "smallest",
    },
    t6: {
      title: "What will the next melon be like?",
      hint: "Look at the melons in the row.",
      ask: "Find the next melon.",
      success: "Big and small melons take turns: the next one is small.",
      fail: "In what order do the melons come: big, small, big…",
      options: ["small melon", "big melon"],
    },
  },
} satisfies Record<Locale, unknown>;

const towers: Pic[] = [
  { kind: "tower", height: 1, width: 0.35, color: "orange" },
  { kind: "tower", height: 0.75, width: 0, color: "yellow" },
  { kind: "tower", height: 0.55, width: 0.6, color: "blue" },
  { kind: "tower", height: 0.15, width: 0.5, color: "green" },
  { kind: "tower", height: 0.4, width: 1, color: "red" },
];
const roads: Pic[] = [
  { kind: "ribbon", length: 1, width: 0.15, color: "yellow" },
  { kind: "ribbon", length: 0.35, width: 0.5, color: "yellow" },
  { kind: "ribbon", length: 0.7, width: 1, color: "yellow" },
];
/** Flower sizes, in the mixed order they are shown. */
const flowers = [0.45, 1, 0.65, 0.28, 0.85];

export function SimilarityDifference({ locale, backHref, labels }: LessonProps) {
  const c = bookDeep(copy[locale]);
  const fit = "size-full";

  const pairs = [
    <Picture key="r1" pic={{ kind: "ribbon", length: 1, width: 0.4, color: "red" }} className="h-10 w-full" />,
    <Picture key="r2" pic={{ kind: "ribbon", length: 0.45, width: 0.4, color: "red" }} className="h-10 w-full" />,
    <Ring key="g1" thick={0.1} className={fit} />,
    <Ring key="g2" thick={1} className={fit} />,
    <Picture key="t1" pic={{ kind: "tree", height: 0.3 }} className={fit} />,
    <Picture key="t2" pic={{ kind: "tree", height: 1 }} className={fit} />,
  ];

  const steps: LessonStep[] = [
    {
      task: 1,
      ...c.t1,
      render: (api) => (
        <TapStep
          items={towers.map((p, i) => ({ node: <Picture pic={p} className={fit} />, label: `${c.t1.label} ${i + 1}` }))}
          asks={[0, 3, 4, 1].map((answer, k) => ({ text: c.t1.asks[k], answer }))}
          layout="grid grid-cols-5 items-end gap-2 sm:gap-4"
          tileClass="h-40 w-full sm:h-56"
          fail={c.t1.fail}
          api={api}
        />
      ),
    },
    {
      task: 2,
      ...c.t2,
      render: (api) => (
        <TapStep
          items={roads.map((p, i) => ({ node: <Picture pic={p} className="h-12 w-full sm:h-14" />, label: `${c.t2.label} ${i + 1}` }))}
          asks={[0, 1, 2].map((answer, k) => ({ text: c.t2.asks[k], answer }))}
          layout="mx-auto flex max-w-2xl flex-col gap-3"
          tileClass="w-full px-3 sm:px-4"
          fail={c.t2.fail}
          api={api}
        />
      ),
    },
    {
      task: 3,
      ...c.t3,
      render: (api) => (
        <TapStep
          items={pairs.map((node, i) => ({ node, label: c.t3.labels[i], className: i < 2 ? "h-24 w-full px-3 sm:h-28" : "h-24 w-full sm:h-28" }))}
          asks={[0, 3, 5].map((answer, k) => ({ text: c.t3.asks[k], answer }))}
          layout="mx-auto grid max-w-2xl grid-cols-2 gap-3 sm:gap-4"
          fail={c.t3.fail}
          api={api}
        />
      ),
    },
    {
      task: 4,
      ...c.t4,
      render: (api) => (
        <ArrangeStep
          items={flowers.map((scale, i) => ({ node: <Picture pic={thing("tulip", scale)} className={fit} />, label: `${c.t4.label} ${i + 1}` }))}
          order={flowers.map((_, i) => i).sort((a, b) => flowers[b] - flowers[a])}
          first={c.t4.first}
          last={c.t4.last}
          tileClass="size-16 sm:size-24"
          fail={c.t4.fail}
          api={api}
        />
      ),
    },
    {
      task: 6,
      ...c.t6,
      render: (api) => (
        <TapStep
          scene={
            <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-2">
              {[1, 0.55, 1, 0.55, 1, 0.55, 1].map((scale, i) => (
                <Picture key={i} pic={thing("melon", scale)} className="size-10 sm:size-16" />
              ))}
              <Missing className="size-10 sm:size-16" />
            </div>
          }
          items={[0.55, 1].map((scale, i) => ({ node: <Picture pic={thing("melon", scale)} className={fit} />, label: c.t6.options[i] }))}
          asks={[{ text: c.t6.ask, answer: 0 }]}
          fail={c.t6.fail}
          api={api}
        />
      ),
    },
  ];

  return <LessonPlayer eyebrow={c.eyebrow} title={c.title} bookPages="6–7" steps={steps} labels={labels} backHref={backHref} />;
}
