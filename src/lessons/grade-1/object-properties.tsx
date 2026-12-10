"use client";

import type { Locale } from "@/i18n/config";
import type { LessonProps } from "@/lessons";
import { LessonPlayer, type LessonStep } from "@/components/lesson/lesson-player";
import { bookDeep } from "@/components/lesson/places";
import { Picture } from "@/components/lesson/picture";
import { ChoiceStep } from "@/components/lesson/steps/choice-step";
import { MatchStep } from "@/components/lesson/steps/match-step";
import { PaintStep } from "@/components/lesson/steps/paint-step";
import { TapStep } from "@/components/lesson/steps/tap-step";
import { shape, thing, type Pic, type Thing } from "@/games/grade-1/pic";
import { Missing } from "./figures";

/*
 * 1-sinf, I qism · 1-dars. Predmetlarning xossalari (darslik, 4–5-betlar).
 * Tayanch soʻzlar: shakli, rangi, oʻlchami.
 */

const copy = {
  uz: {
    eyebrow: "1-dars",
    title: "Predmetlarning xossalari",
    paint: {
      title: "Boʻyang.",
      hint: "Katta shakllarni kichik shakllar rangiga boʻyang.",
      success: "Kvadrat — yashil, doira — koʻk, uchburchak — qizil.",
      fail: "Namunaga qarang: har bir shakl qanday rangda?",
      paints: ["yashil", "koʻk", "qizil", "sariq"],
      targets: ["kvadrat", "doira", "uchburchak"],
    },
    t2: {
      title: "Siz quyidagi shakllardan qaysilarini bilasiz?",
      hint: "Aytilgan shaklni toping va bosing.",
      success: "Kvadrat, romb, doira, uchburchak va toʻgʻri toʻrtburchak.",
      fail: "Bu boshqa shakl. Burchaklari va tomonlarini sanang.",
      names: ["kvadrat", "romb", "doira", "uchburchak", "toʻgʻri toʻrtburchak"],
      asks: ["Doirani toping.", "Kvadratni toping.", "Uchburchakni toping.", "Rombni toping.", "Toʻgʻri toʻrtburchakni toping."],
    },
    rule: {
      title: "Shakllar nimasi bilan farq qiladi?",
      hint: "Shakllarni shakli, oʻlchami va rangi boʻyicha taqqoslang.",
      question: "Ular nimasi bilan farq qiladi?",
      options: ["shakli", "oʻlchami", "rangi"],
      parts: ["a", "b", "d"],
      success: ["Ular shakli bilan farq qiladi: kvadrat va doira.", "Ular oʻlchami bilan farq qiladi: katta va kichik doira.", "Ular rangi bilan farq qiladi: koʻk va yashil doira."],
      fail: "Ikkala shaklni solishtiring: nimasi bir xil, nimasi har xil?",
    },
    t3: {
      title: "Har bir tokchada joylashgan predmetlar uchun umumiy shakl chizing.",
      hint: "Tokchadagi predmetlarga qarang va ularga mos shaklni bosing.",
      question: "Bu predmetlar qaysi shaklga oʻxshaydi?",
      success: "Har bir tokcha uchun umumiy shakl topildi.",
      fail: "Predmetlarning chetiga qarang: ular dumaloqmi yoki burchaklimi?",
      shelf: "Tokcha",
      choices: ["kvadrat", "uchburchak", "doira"],
    },
    t4: {
      title: "Davom ettiring.",
      hint: "Qatorda navbatdagi shakl qaysi?",
      ask: "Navbatdagi shaklni toping.",
      success: "Shakllar navbat bilan takrorlanadi: kvadrat, doira, kvadrat, doira…",
      fail: "Qatordagi shakllar qanday tartibda takrorlanyapti?",
      options: ["koʻk doira", "qizil kvadrat", "sariq uchburchak"],
    },
    t5: {
      title: "Rasm bilan unga oʻxshash shaklni chiziq yordamida tutashtiring.",
      hint: "Rasmga qarang va unga oʻxshash shaklni bosing.",
      question: "Rasm qaysi shaklga oʻxshaydi?",
      success: "Quyosh — doira, pitsa boʻlagi — uchburchak, vafli — kvadrat.",
      fail: "Rasmning chetiga qarang: u qaysi shaklga oʻxshaydi?",
      items: ["quyosh", "pitsa boʻlagi", "vafli"],
      choices: ["uchburchak", "kvadrat", "doira"],
    },
  },
  ru: {
    eyebrow: "Урок 1",
    title: "Свойства предметов",
    paint: {
      title: "Раскрасьте.",
      hint: "Раскрасьте большие фигуры в цвета маленьких.",
      success: "Квадрат — зелёный, круг — синий, треугольник — красный.",
      fail: "Посмотрите на образец: какого цвета каждая фигура?",
      paints: ["зелёный", "синий", "красный", "жёлтый"],
      targets: ["квадрат", "круг", "треугольник"],
    },
    t2: {
      title: "Какие из этих фигур вы знаете?",
      hint: "Найдите названную фигуру и нажмите на неё.",
      success: "Квадрат, ромб, круг, треугольник и прямоугольник.",
      fail: "Это другая фигура. Посчитайте её углы и стороны.",
      names: ["квадрат", "ромб", "круг", "треугольник", "прямоугольник"],
      asks: ["Найдите круг.", "Найдите квадрат.", "Найдите треугольник.", "Найдите ромб.", "Найдите прямоугольник."],
    },
    rule: {
      title: "Чем отличаются фигуры?",
      hint: "Сравните фигуры по форме, размеру и цвету.",
      question: "Чем они отличаются?",
      options: ["формой", "размером", "цветом"],
      parts: ["а", "б", "в"],
      success: ["Они отличаются формой: квадрат и круг.", "Они отличаются размером: большой и маленький круг.", "Они отличаются цветом: синий и зелёный круг."],
      fail: "Сравните две фигуры: что у них одинаковое, а что разное?",
    },
    t3: {
      title: "Нарисуйте общую фигуру для предметов на каждой полке.",
      hint: "Посмотрите на предметы на полке и нажмите на подходящую фигуру.",
      question: "На какую фигуру похожи эти предметы?",
      success: "Для каждой полки найдена общая фигура.",
      fail: "Посмотрите на края предметов: они круглые или с углами?",
      shelf: "Полка",
      choices: ["квадрат", "треугольник", "круг"],
    },
    t4: {
      title: "Продолжите.",
      hint: "Какая фигура в ряду следующая?",
      ask: "Найдите следующую фигуру.",
      success: "Фигуры повторяются по очереди: квадрат, круг, квадрат, круг…",
      fail: "В каком порядке повторяются фигуры в ряду?",
      options: ["синий круг", "красный квадрат", "жёлтый треугольник"],
    },
    t5: {
      title: "Соедините линией рисунок с похожей на него фигурой.",
      hint: "Посмотрите на рисунок и нажмите на похожую фигуру.",
      question: "На какую фигуру похож рисунок?",
      success: "Солнце — круг, кусок пиццы — треугольник, вафля — квадрат.",
      fail: "Посмотрите на края рисунка: на какую фигуру он похож?",
      items: ["солнце", "кусок пиццы", "вафля"],
      choices: ["треугольник", "квадрат", "круг"],
    },
  },
  en: {
    eyebrow: "Lesson 1",
    title: "Properties of objects",
    paint: {
      title: "Colour in.",
      hint: "Colour the big shapes like the small ones.",
      success: "Square — green, circle — blue, triangle — red.",
      fail: "Look at the sample: what colour is each shape?",
      paints: ["green", "blue", "red", "yellow"],
      targets: ["square", "circle", "triangle"],
    },
    t2: {
      title: "Which of these shapes do you know?",
      hint: "Find the shape that is named and tap it.",
      success: "Square, rhombus, circle, triangle and rectangle.",
      fail: "That is another shape. Count its corners and sides.",
      names: ["square", "rhombus", "circle", "triangle", "rectangle"],
      asks: ["Find the circle.", "Find the square.", "Find the triangle.", "Find the rhombus.", "Find the rectangle."],
    },
    rule: {
      title: "How are the shapes different?",
      hint: "Compare the shapes by shape, size and colour.",
      question: "How are they different?",
      options: ["shape", "size", "colour"],
      parts: ["a", "b", "c"],
      success: ["They differ in shape: a square and a circle.", "They differ in size: a big and a small circle.", "They differ in colour: a blue and a green circle."],
      fail: "Compare the two shapes: what is the same, and what is different?",
    },
    t3: {
      title: "Draw one shape for the objects on each shelf.",
      hint: "Look at the objects on the shelf and tap the shape that fits.",
      question: "Which shape do these objects look like?",
      success: "Every shelf has its shape.",
      fail: "Look at the edges of the objects: are they round or do they have corners?",
      shelf: "Shelf",
      choices: ["square", "triangle", "circle"],
    },
    t4: {
      title: "Continue.",
      hint: "Which shape comes next in the row?",
      ask: "Find the next shape.",
      success: "The shapes take turns: square, circle, square, circle…",
      fail: "In what order do the shapes repeat?",
      options: ["blue circle", "red square", "yellow triangle"],
    },
    t5: {
      title: "Draw a line from each picture to the shape it looks like.",
      hint: "Look at the picture and tap the shape it looks like.",
      question: "Which shape does the picture look like?",
      success: "Sun — circle, slice of pizza — triangle, waffle — square.",
      fail: "Look at the edges of the picture: which shape is it like?",
      items: ["sun", "slice of pizza", "waffle"],
      choices: ["triangle", "square", "circle"],
    },
  },
} satisfies Record<Locale, unknown>;

const big = "size-full";

/** Three objects standing on a shelf. */
function Shelf({ things }: { things: Thing[] }) {
  return (
    <div className="flex flex-col items-stretch">
      <div className="flex items-end justify-center gap-2 px-2">
        {things.map((t) => (
          <Picture key={t} pic={thing(t)} className="size-14 sm:size-20" />
        ))}
      </div>
      <span className="h-3 rounded-sm bg-[#9a6232] shadow-[0_3px_0_#6e4220]" />
    </div>
  );
}

export function ObjectProperties({ locale, backHref, labels }: LessonProps) {
  const c = bookDeep(copy[locale]);

  const twoShapes = (a: Pic, b: Pic) => (
    <div className="flex items-center justify-center gap-6 sm:gap-10">
      <Picture pic={a} className="size-24 sm:size-32" />
      <Picture pic={b} className="size-24 sm:size-32" />
    </div>
  );
  const pairs = [
    twoShapes(shape("square", "green"), shape("circle", "green")),
    twoShapes(shape("circle", "blue"), shape("circle", "blue", 0.5)),
    twoShapes(shape("circle", "blue"), shape("circle", "green")),
  ];

  const known: Pic[] = [shape("square", "green"), shape("rhombus", "purple"), shape("circle", "blue"), shape("triangle", "yellow"), shape("rectangle", "red")];
  const shelves: Thing[][] = [["window", "waffle", "gift"], ["pizza", "cheese", "warning"], ["ball", "coin", "cookie"]];
  const shelfShapes: Pic[] = [shape("square", "green"), shape("triangle", "yellow"), shape("circle", "red")];
  const pattern: Pic[] = [shape("square", "red"), shape("circle", "blue"), shape("square", "red"), shape("circle", "blue"), shape("square", "red")];
  const lookAlike: Pic[] = [shape("triangle", "blue"), shape("square", "purple"), shape("circle", "red")];

  const steps: LessonStep[] = [
    {
      ...c.paint,
      render: (api) => (
        <PaintStep
          sample={
            <div className="flex gap-3 rounded-2xl bg-book px-4 py-2">
              {[shape("square", "green"), shape("circle", "blue"), shape("triangle", "red")].map((p, i) => (
                <Picture key={i} pic={p} className="size-9 sm:size-11" />
              ))}
            </div>
          }
          paints={(["green", "blue", "red", "yellow"] as const).map((color, i) => ({ color, label: c.paint.paints[i] }))}
          targets={[
            { shape: "square", want: "green", label: c.paint.targets[0] },
            { shape: "circle", want: "blue", label: c.paint.targets[1] },
            { shape: "triangle", want: "red", label: c.paint.targets[2] },
          ]}
          fail={c.paint.fail}
          api={api}
        />
      ),
    },
    {
      task: 2,
      ...c.t2,
      render: (api) => (
        <TapStep
          items={known.map((p, i) => ({ node: <Picture pic={p} className={big} />, label: c.t2.names[i] }))}
          asks={[2, 0, 3, 1, 4].map((answer, k) => ({ text: c.t2.asks[k], answer }))}
          tileClass="size-24 sm:size-32"
          fail={c.t2.fail}
          api={api}
        />
      ),
    },
    ...pairs.map(
      (figure, k): LessonStep => ({
        part: c.rule.parts[k],
        title: c.rule.title,
        hint: c.rule.hint,
        success: c.rule.success[k],
        render: (api) => (
          <ChoiceStep figure={figure} question={c.rule.question} options={c.rule.options} answer={c.rule.options[k]} fail={c.rule.fail} api={api} />
        ),
      }),
    ),
    {
      task: 3,
      ...c.t3,
      render: (api) => (
        <MatchStep
          items={shelves.map((s, i) => ({ node: <Shelf things={s} />, label: `${c.t3.shelf} ${i + 1}`, answer: i, className: "h-auto" }))}
          choices={shelfShapes.map((p, i) => ({
            node: (
              <span className="flex flex-col items-center gap-1">
                <Picture pic={p} className="size-14 sm:size-20" />
                <span className="font-book text-sm font-extrabold sm:text-base">{c.t3.choices[i]}</span>
              </span>
            ),
            label: c.t3.choices[i],
          }))}
          question={c.t3.question}
          fail={c.t3.fail}
          api={api}
        />
      ),
    },
    {
      task: 4,
      ...c.t4,
      render: (api) => (
        <TapStep
          scene={
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              {pattern.map((p, i) => (
                <Picture key={i} pic={p} className="size-12 sm:size-16" />
              ))}
              <Missing className="size-12 sm:size-16" />
            </div>
          }
          items={[shape("circle", "blue"), shape("square", "red"), shape("triangle", "yellow")].map((p, i) => ({
            node: <Picture pic={p} className={big} />,
            label: c.t4.options[i],
          }))}
          asks={[{ text: c.t4.ask, answer: 0 }]}
          fail={c.t4.fail}
          api={api}
        />
      ),
    },
    {
      task: 5,
      ...c.t5,
      render: (api) => (
        <MatchStep
          items={(["sun", "pizza", "waffle"] as const).map((t, i) => ({
            node: <Picture pic={thing(t)} className="size-28 sm:size-36" />,
            thumb: <Picture pic={thing(t)} className="size-8" />,
            label: c.t5.items[i],
            answer: [2, 0, 1][i],
          }))}
          choices={lookAlike.map((p, i) => ({ node: <Picture pic={p} className="size-20 sm:size-24" />, label: c.t5.choices[i] }))}
          question={c.t5.question}
          fail={c.t5.fail}
          api={api}
        />
      ),
    },
  ];

  return <LessonPlayer eyebrow={c.eyebrow} title={c.title} bookPages="4–5" steps={steps} labels={labels} backHref={backHref} />;
}
