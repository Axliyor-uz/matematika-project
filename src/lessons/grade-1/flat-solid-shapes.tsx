"use client";

import type { Locale } from "@/i18n/config";
import type { LessonProps } from "@/lessons";
import { LessonPlayer, type LessonStep } from "@/components/lesson/lesson-player";
import { book, bookDeep } from "@/components/lesson/places";
import { Picture } from "@/components/lesson/picture";
import { ArrangeStep } from "@/components/lesson/steps/arrange-step";
import { ChoiceStep } from "@/components/lesson/steps/choice-step";
import { CountStep } from "@/components/lesson/steps/count-step";
import { MatchStep } from "@/components/lesson/steps/match-step";
import { TapStep } from "@/components/lesson/steps/tap-step";
import { isSolid, shape, shapeNames, thing, type Color, type Shape, type Solid, type Thing } from "@/games/grade-1/pic";
import { CubeTower, Disc } from "./figures";

/*
 * 1-sinf, I qism · 5-dars. Yassi va hajmli shakllar (darslik, 12–13-betlar).
 * Tayanch soʻzlar: yassi shakllar, hajmli shakllar.
 */

const copy = {
  uz: {
    eyebrow: "5-dars",
    title: "Yassi va hajmli shakllar",
    parts: ["a", "b", "d"],
    t1: {
      title: "Shakllarni yassi va hajmli shakllarga ajrating.",
      hint: "Shakl qaysi ustunga tegishli? Ustunni bosing.",
      question: "Bu shakl yassimi yoki hajmlimi?",
      success: "Doira, uchburchak, kvadrat, romb — yassi; kub, silindr, shar, konus — hajmli.",
      fail: "Yassi shaklni qogʻozga chizish mumkin, hajmli shaklni esa qoʻlga olish mumkin.",
      bins: ["Yassi shakllar", "Hajmli shakllar"],
    },
    t1b: {
      title: "Hajmli shakllarni toping.",
      hint: "Aytilgan shaklni toping va bosing.",
      success: "Shar, kub, silindr, konus, piramida va kuboid.",
      fail: "Bu boshqa shakl. Jadvalga yana bir bor qarang.",
      find: (name: string) => `${name[0].toUpperCase()}${name.slice(1)}ni toping.`,
    },
    t2: {
      title: "Predmetlar bilan ularga mos shakllarni chiziqlar yordamida tutashtiring.",
      hint: "Predmetga qarang va unga mos shaklni bosing.",
      question: "Bu predmet qaysi shaklga oʻxshaydi?",
      success: "Koptok — shar, banka — silindr, gʻisht — kuboid, sovgʻa qutisi — kub, muzqaymoq — konus.",
      fail: "Predmetni har tomondan tasavvur qiling: u qaysi shaklga oʻxshaydi?",
      items: ["koptok", "banka", "gʻisht", "sovgʻa qutisi", "muzqaymoq"],
    },
    tower: "Kublardan yasalgan minora",
    t3: {
      title: "Ushbu minorani yasash uchun qanday shakllar kerak boʻlgan?",
      hint: "Minoraga qarang va savolga javob bering.",
      count: "Minorada nechta kub bor?",
      countSuccess: "Minorada 8 ta kub bor.",
      countFail: "Kublarni qatorma-qator sanang: pastdan yuqoriga.",
      most: "Qanday kub koʻproq: qizilmi, sariqmi yoki yashilmi?",
      colors: ["qizil", "sariq", "yashil"],
      mostSuccess: "Qizil kub koʻproq: 4 ta.",
      mostFail: "Har bir rangdagi kublarni alohida sanang.",
      bottom: "Eng pastki qatorda nechta kub bor?",
      bottomSuccess: "Eng pastki qatorda 4 ta kub bor.",
      bottomFail: "Faqat eng pastki qatordagi kublarni sanang.",
    },
    t4: {
      title: "Piramida halqalari rangini kattasidan kichigiga qarab ketma-ketlikda aytib bering.",
      hint: "Eng katta halqadan boshlab bosing.",
      success: "Qizil, toʻq sariq, yashil, koʻk.",
      fail: "Qolgan halqalar orasidan eng kattasini toping.",
      names: ["yashil halqa", "qizil halqa", "koʻk halqa", "toʻq sariq halqa"],
      first: "eng katta",
      last: "eng kichik",
    },
  },
  ru: {
    eyebrow: "Урок 5",
    title: "Плоские и объёмные фигуры",
    parts: ["а", "б", "в"],
    t1: {
      title: "Разделите фигуры на плоские и объёмные.",
      hint: "В какой столбец относится фигура? Нажмите на столбец.",
      question: "Эта фигура плоская или объёмная?",
      success: "Круг, треугольник, квадрат, ромб — плоские; куб, цилиндр, шар, конус — объёмные.",
      fail: "Плоскую фигуру можно нарисовать на бумаге, а объёмную — взять в руки.",
      bins: ["Плоские фигуры", "Объёмные фигуры"],
    },
    t1b: {
      title: "Найдите объёмные фигуры.",
      hint: "Найдите названную фигуру и нажмите на неё.",
      success: "Шар, куб, цилиндр, конус, пирамида и прямоугольный параллелепипед.",
      fail: "Это другая фигура. Посмотрите на таблицу ещё раз.",
      find: (name: string) => `Найдите: ${name}.`,
    },
    t2: {
      title: "Соедините линиями предметы с подходящими им фигурами.",
      hint: "Посмотрите на предмет и нажмите на подходящую фигуру.",
      question: "На какую фигуру похож этот предмет?",
      success: "Мяч — шар, банка — цилиндр, кирпич — параллелепипед, коробка с подарком — куб, мороженое — конус.",
      fail: "Представьте предмет со всех сторон: на какую фигуру он похож?",
      items: ["мяч", "банка", "кирпич", "коробка с подарком", "мороженое"],
    },
    tower: "Башня из кубиков",
    t3: {
      title: "Какие фигуры понадобились, чтобы построить эту башню?",
      hint: "Посмотрите на башню и ответьте на вопрос.",
      count: "Сколько кубиков в башне?",
      countSuccess: "В башне 8 кубиков.",
      countFail: "Считайте кубики ряд за рядом: снизу вверх.",
      most: "Каких кубиков больше: красных, жёлтых или зелёных?",
      colors: ["красных", "жёлтых", "зелёных"],
      mostSuccess: "Красных кубиков больше: 4.",
      mostFail: "Посчитайте кубики каждого цвета отдельно.",
      bottom: "Сколько кубиков в самом нижнем ряду?",
      bottomSuccess: "В самом нижнем ряду 4 кубика.",
      bottomFail: "Считайте только кубики самого нижнего ряда.",
    },
    t4: {
      title: "Назовите цвета колец пирамидки по порядку, от самого большого к самому маленькому.",
      hint: "Начните с самого большого кольца.",
      success: "Красное, оранжевое, зелёное, синее.",
      fail: "Найдите самое большое из оставшихся колец.",
      names: ["зелёное кольцо", "красное кольцо", "синее кольцо", "оранжевое кольцо"],
      first: "самое большое",
      last: "самое маленькое",
    },
  },
  en: {
    eyebrow: "Lesson 5",
    title: "Flat and solid shapes",
    parts: ["a", "b", "c"],
    t1: {
      title: "Sort the shapes into flat and solid shapes.",
      hint: "Which column does the shape belong to? Tap the column.",
      question: "Is this shape flat or solid?",
      success: "Circle, triangle, square, rhombus are flat; cube, cylinder, sphere, cone are solid.",
      fail: "A flat shape can be drawn on paper; a solid shape can be held in your hand.",
      bins: ["Flat shapes", "Solid shapes"],
    },
    t1b: {
      title: "Find the solid shapes.",
      hint: "Find the shape that is named and tap it.",
      success: "Sphere, cube, cylinder, cone, pyramid and cuboid.",
      fail: "That is another shape. Look at the table once more.",
      find: (name: string) => `Find the ${name}.`,
    },
    t2: {
      title: "Draw lines to connect the objects with the shapes they match.",
      hint: "Look at the object and tap the shape that matches it.",
      question: "Which shape does this object look like?",
      success: "Ball — sphere, can — cylinder, brick — cuboid, gift box — cube, ice cream — cone.",
      fail: "Imagine the object from every side: which shape is it like?",
      items: ["ball", "can", "brick", "gift box", "ice cream"],
    },
    tower: "A tower made of cubes",
    t3: {
      title: "Which shapes were needed to build this tower?",
      hint: "Look at the tower and answer the question.",
      count: "How many cubes are in the tower?",
      countSuccess: "There are 8 cubes in the tower.",
      countFail: "Count the cubes row by row, from the bottom up.",
      most: "Which cubes are there more of: red, yellow or green?",
      colors: ["red", "yellow", "green"],
      mostSuccess: "There are more red cubes: 4.",
      mostFail: "Count the cubes of each colour separately.",
      bottom: "How many cubes are in the bottom row?",
      bottomSuccess: "There are 4 cubes in the bottom row.",
      bottomFail: "Count only the cubes of the bottom row.",
    },
    t4: {
      title: "Name the colours of the pyramid's rings in order, from the biggest to the smallest.",
      hint: "Start with the biggest ring.",
      success: "Red, orange, green, blue.",
      fail: "Find the biggest of the rings that are left.",
      names: ["green ring", "red ring", "blue ring", "orange ring"],
      first: "biggest",
      last: "smallest",
    },
  },
} satisfies Record<Locale, unknown>;

const toSort: [Shape, Color][] = [
  ["cube", "red"],
  ["circle", "blue"],
  ["cylinder", "yellow"],
  ["triangle", "purple"],
  ["sphere", "orange"],
  ["square", "yellow"],
  ["cone", "green"],
  ["rhombus", "green"],
];
const solidColors: Record<Solid, Color> = { sphere: "orange", cube: "red", cuboid: "purple", cylinder: "yellow", cone: "green", pyramid: "blue" };
const objects: [Thing, Solid][] = [
  ["ball", "sphere"],
  ["can", "cylinder"],
  ["brick", "cuboid"],
  ["gift", "cube"],
  ["iceCream", "cone"],
];
const tower: Color[][] = [
  ["red", "yellow", "green", "red"],
  ["yellow", "red", "green"],
  ["red"],
];
/** Pyramid rings, in the mixed order they are shown. */
const rings: [Color, number][] = [
  ["green", 0.5],
  ["red", 1],
  ["blue", 0.2],
  ["orange", 0.75],
];

export function FlatSolidShapes({ locale, backHref, labels }: LessonProps) {
  const c = bookDeep(copy[locale]);
  const say = (s: Shape) => book(shapeNames[s][locale === "uz" ? 0 : locale === "ru" ? 1 : 2]);

  /** A shape with its name under it, as in the textbook's table. */
  const named = (s: Shape, color: Color, size: string) => (
    <span className="flex flex-col items-center gap-1">
      <Picture pic={shape(s, color)} className={size} />
      <span className="font-book text-sm font-extrabold sm:text-base">{say(s)}</span>
    </span>
  );
  const towerFigure = <CubeTower rows={tower} label={c.tower} className="h-40 sm:h-52" />;

  const solidsShown: Solid[] = ["cube", "sphere", "pyramid", "cylinder", "cuboid", "cone"];
  const asked: Solid[] = ["sphere", "cube", "cylinder", "cone", "pyramid", "cuboid"];

  const towerQuestion = (k: number, question: string, options: string[], answer: string, success: string, fail: string): LessonStep => ({
    task: 3,
    part: c.parts[k],
    title: c.t3.title,
    hint: c.t3.hint,
    success,
    render: (api) => <ChoiceStep figure={towerFigure} question={question} options={options} answer={answer} fail={fail} api={api} />,
  });

  const steps: LessonStep[] = [
    {
      task: 1,
      part: c.parts[0],
      ...c.t1,
      render: (api) => (
        <MatchStep
          items={toSort.map(([s, color]) => ({
            node: named(s, color, "size-24 sm:size-28"),
            thumb: <Picture pic={shape(s, color)} className="size-8" />,
            label: say(s),
            answer: isSolid(s) ? 1 : 0,
            className: "h-auto",
          }))}
          choices={c.t1.bins.map((bin, k) => ({
            node: (
              <span className="flex items-center gap-2 sm:gap-3">
                <Picture pic={k ? shape("pyramid", "orange") : shape("rhombus", "green")} className="size-10 sm:size-14" />
                <span className="font-book text-base font-black sm:text-xl">{bin}</span>
              </span>
            ),
            label: bin,
            className: "h-20 sm:h-24",
          }))}
          question={c.t1.question}
          fail={c.t1.fail}
          api={api}
        />
      ),
    },
    {
      task: 1,
      part: c.parts[1],
      ...c.t1b,
      render: (api) => (
        <TapStep
          items={solidsShown.map((s) => ({ node: <Picture pic={shape(s, solidColors[s])} className="size-full" />, label: say(s) }))}
          asks={asked.map((s) => ({ text: c.t1b.find(say(s)), answer: solidsShown.indexOf(s) }))}
          layout="mx-auto grid max-w-2xl grid-cols-3 gap-3 sm:gap-4"
          tileClass="aspect-square w-full p-3 sm:p-5"
          fail={c.t1b.fail}
          api={api}
        />
      ),
    },
    {
      task: 2,
      ...c.t2,
      render: (api) => (
        <MatchStep
          items={objects.map(([t], i) => ({
            node: <Picture pic={thing(t)} className="size-28 sm:size-36" />,
            thumb: <Picture pic={thing(t)} className="size-8" />,
            label: c.t2.items[i],
            answer: i,
          }))}
          choices={objects.map(([, s]) => ({ node: named(s, solidColors[s], "size-12 sm:size-16"), label: say(s) }))}
          question={c.t2.question}
          fail={c.t2.fail}
          api={api}
        />
      ),
    },
    {
      task: 3,
      part: c.parts[0],
      title: c.t3.title,
      hint: c.t3.hint,
      success: c.t3.countSuccess,
      render: (api) => (
        <CountStep rounds={[{ question: c.t3.count, answer: 8, figure: towerFigure }]} check={labels.check} fail={c.t3.countFail} api={api} />
      ),
    },
    towerQuestion(1, c.t3.most, c.t3.colors, c.t3.colors[0], c.t3.mostSuccess, c.t3.mostFail),
    towerQuestion(2, c.t3.bottom, ["3", "4", "5"], "4", c.t3.bottomSuccess, c.t3.bottomFail),
    {
      task: 4,
      ...c.t4,
      render: (api) => (
        <ArrangeStep
          items={rings.map(([color, width], i) => ({ node: <Disc color={color} width={width} className="w-full" />, label: c.t4.names[i] }))}
          order={rings.map((_, i) => i).sort((a, b) => rings[b][1] - rings[a][1])}
          first={c.t4.first}
          last={c.t4.last}
          tileClass="h-14 w-24 sm:h-16 sm:w-36"
          fail={c.t4.fail}
          api={api}
        />
      ),
    },
  ];

  return <LessonPlayer eyebrow={c.eyebrow} title={c.title} bookPages="12–13" steps={steps} labels={labels} backHref={backHref} />;
}
