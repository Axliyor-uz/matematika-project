"use client";

import type { Locale } from "@/i18n/config";
import type { LessonProps } from "@/lessons";
import { LessonPlayer, type LessonStep } from "@/components/lesson/lesson-player";
import { bookDeep } from "@/components/lesson/places";
import { Picture } from "@/components/lesson/picture";
import { ArrangeStep } from "@/components/lesson/steps/arrange-step";
import { ArrowsStep } from "@/components/lesson/steps/arrows-step";
import { ChoiceStep } from "@/components/lesson/steps/choice-step";
import { PaintStep } from "@/components/lesson/steps/paint-step";
import { TapStep } from "@/components/lesson/steps/tap-step";
import { shape, type Color } from "@/games/grade-1/pic";
import { Flag } from "./figures";

/*
 * 1-sinf, I qism · 3-dars. Predmetlarning joylashishi (darslik, 8–9-betlar).
 * Tayanch soʻzlar: tepada, pastda, chapda, oʻngda.
 */

const copy = {
  uz: {
    eyebrow: "3-dars",
    title: "Predmetlarning joylashishi",
    flag: "Oʻzbekiston Respublikasining Davlat bayrogʻi",
    t1: {
      title: "Tayanch soʻzlardan foydalanib, Oʻzbekistonning bayrogʻini taʼriflab bering.",
      hint: "Bayroqqa qarang va javobni tanlang.",
      parts: ["a", "b", "d"],
      questions: ["Bayroqning tepasida qanday rang joylashgan?", "Bayroqning pastida qanday rang joylashgan?", "Oy va yulduzlar bayroqning qaysi tomonida joylashgan?"],
      options: [["koʻk", "oq", "yashil"], ["koʻk", "oq", "yashil"], ["chapda", "oʻngda"]],
      answers: ["koʻk", "yashil", "chapda"],
      success: ["Bayroqning tepasida — koʻk rang.", "Bayroqning pastida — yashil rang.", "Oy va yulduzlar bayroqning tepasida, chap tomonida joylashgan."],
      fail: "Bayroqqa yana bir bor diqqat bilan qarang.",
    },
    t3: {
      title: "Rasmdagi chapdan birinchi munchoqni toʻq sariq, oʻngdan birinchisini koʻk, qolganlarini esa yashil rangga boʻyang.",
      hint: "Avval rangni tanlang, keyin munchoqni bosing.",
      success: "Chapdan birinchi — toʻq sariq, oʻngdan birinchi — koʻk, qolganlari — yashil.",
      fail: "Chapdan birinchi munchoq — toʻq sariq, oʻngdan birinchisi — koʻk, qolganlari — yashil.",
      paints: ["toʻq sariq", "koʻk", "yashil"],
      bead: "munchoq",
    },
    sides: {
      title: "Har bir katakning 4 ta tomoni bor: chap, oʻng, tepa, past.",
      hint: "Katakning aytilgan tomonini bosing.",
      success: "Katakning chap, oʻng, tepa va past tomonlarini bilasiz.",
      fail: "Bu boshqa tomon. Qaysi tomon chapda, qaysi biri oʻngda?",
      labels: ["tepa", "chap", "oʻng", "past"],
      asks: ["Katakning chap tomonini bosing.", "Katakning oʻng tomonini bosing.", "Katakning tepa tomonini bosing.", "Katakning past tomonini bosing."],
    },
    t5: {
      title: "Shakllarni shunday joylashtiringki, kvadrat uchburchakdan oʻng tomonda, doiradan chap tomonda boʻlsin.",
      hint: "Shakllarni chapdan oʻngga qarab bosing.",
      success: "Uchburchak, kvadrat, doira: kvadrat uchburchakdan oʻngda, doiradan chapda.",
      fail: "Kvadrat uchburchakdan oʻng tomonda, doiradan chap tomonda turishi kerak.",
      names: ["kvadrat", "doira", "uchburchak"],
      first: "chapda",
      last: "oʻngda",
    },
    t6: {
      title: "Katakchalar ichiga strelkalarni shunday chizingki, ulardan ikkitasi oʻng, uchtasi esa chap tomonni koʻrsatsin.",
      hint: "Katakchani bosing: strelka oʻngga, yana bossangiz — chapga buriladi.",
      success: "2 ta strelka oʻng tomonni, 3 tasi chap tomonni koʻrsatyapti.",
      fail: "Strelkalarni sanang: ikkitasi oʻngga, uchtasi chapga.",
    },
  },
  ru: {
    eyebrow: "Урок 3",
    title: "Расположение предметов",
    flag: "Государственный флаг Республики Узбекистан",
    t1: {
      title: "Опишите флаг Узбекистана, используя ключевые слова.",
      hint: "Посмотрите на флаг и выберите ответ.",
      parts: ["а", "б", "в"],
      questions: ["Какой цвет на флаге вверху?", "Какой цвет на флаге внизу?", "С какой стороны флага находятся полумесяц и звёзды?"],
      options: [["синий", "белый", "зелёный"], ["синий", "белый", "зелёный"], ["слева", "справа"]],
      answers: ["синий", "зелёный", "слева"],
      success: ["Вверху флага — синий цвет.", "Внизу флага — зелёный цвет.", "Полумесяц и звёзды находятся вверху, с левой стороны флага."],
      fail: "Посмотрите на флаг ещё раз внимательно.",
    },
    t3: {
      title: "Раскрасьте первую слева бусину в оранжевый цвет, первую справа — в синий, а остальные — в зелёный.",
      hint: "Сначала выберите цвет, потом нажмите на бусину.",
      success: "Первая слева — оранжевая, первая справа — синяя, остальные — зелёные.",
      fail: "Первая слева бусина — оранжевая, первая справа — синяя, остальные — зелёные.",
      paints: ["оранжевый", "синий", "зелёный"],
      bead: "бусина",
    },
    sides: {
      title: "У каждой клетки 4 стороны: левая, правая, верхняя, нижняя.",
      hint: "Нажмите на названную сторону клетки.",
      success: "Вы знаете левую, правую, верхнюю и нижнюю стороны клетки.",
      fail: "Это другая сторона. Какая сторона слева, а какая справа?",
      labels: ["верхняя", "левая", "правая", "нижняя"],
      asks: ["Нажмите на левую сторону клетки.", "Нажмите на правую сторону клетки.", "Нажмите на верхнюю сторону клетки.", "Нажмите на нижнюю сторону клетки."],
    },
    t5: {
      title: "Расположите фигуры так, чтобы квадрат был справа от треугольника и слева от круга.",
      hint: "Нажимайте на фигуры слева направо.",
      success: "Треугольник, квадрат, круг: квадрат справа от треугольника и слева от круга.",
      fail: "Квадрат должен быть справа от треугольника и слева от круга.",
      names: ["квадрат", "круг", "треугольник"],
      first: "слева",
      last: "справа",
    },
    t6: {
      title: "Нарисуйте в клетках стрелки так, чтобы две из них показывали вправо, а три — влево.",
      hint: "Нажмите на клетку: стрелка повернётся вправо, ещё раз — влево.",
      success: "2 стрелки показывают вправо, 3 — влево.",
      fail: "Посчитайте стрелки: две — вправо, три — влево.",
    },
  },
  en: {
    eyebrow: "Lesson 3",
    title: "Position of objects",
    flag: "State Flag of the Republic of Uzbekistan",
    t1: {
      title: "Describe the flag of Uzbekistan using the key words.",
      hint: "Look at the flag and choose the answer.",
      parts: ["a", "b", "c"],
      questions: ["What colour is at the top of the flag?", "What colour is at the bottom of the flag?", "On which side of the flag are the crescent and the stars?"],
      options: [["blue", "white", "green"], ["blue", "white", "green"], ["on the left", "on the right"]],
      answers: ["blue", "green", "on the left"],
      success: ["At the top of the flag is blue.", "At the bottom of the flag is green.", "The crescent and the stars are at the top, on the left side of the flag."],
      fail: "Look at the flag carefully once more.",
    },
    t3: {
      title: "Colour the first bead from the left orange, the first from the right blue, and the others green.",
      hint: "First choose a colour, then tap a bead.",
      success: "First from the left — orange, first from the right — blue, the others — green.",
      fail: "The first bead from the left is orange, the first from the right is blue, the others are green.",
      paints: ["orange", "blue", "green"],
      bead: "bead",
    },
    sides: {
      title: "Every square of the grid has 4 sides: left, right, top, bottom.",
      hint: "Tap the side of the square that is named.",
      success: "You know the left, right, top and bottom sides of a square.",
      fail: "That is another side. Which side is on the left, which on the right?",
      labels: ["top", "left", "right", "bottom"],
      asks: ["Tap the left side of the square.", "Tap the right side of the square.", "Tap the top side of the square.", "Tap the bottom side of the square."],
    },
    t5: {
      title: "Place the shapes so that the square is to the right of the triangle and to the left of the circle.",
      hint: "Tap the shapes from left to right.",
      success: "Triangle, square, circle: the square is right of the triangle and left of the circle.",
      fail: "The square must be to the right of the triangle and to the left of the circle.",
      names: ["square", "circle", "triangle"],
      first: "left",
      last: "right",
    },
    t6: {
      title: "Draw arrows in the boxes so that two point right and three point left.",
      hint: "Tap a box: the arrow points right; tap again and it points left.",
      success: "2 arrows point right, 3 point left.",
      fail: "Count the arrows: two to the right, three to the left.",
    },
  },
} satisfies Record<Locale, unknown>;

const beads: Color[] = ["orange", "green", "green", "green", "green", "green", "blue"];

export function ObjectPositions({ locale, backHref, labels }: LessonProps) {
  const c = bookDeep(copy[locale]);

  const bar = "block rounded-full bg-ink";
  const sides = [
    { node: <span className={`${bar} h-2 w-full`} />, className: "col-start-2 row-start-1 h-10 w-36 sm:w-44" },
    { node: <span className={`${bar} h-full w-2`} />, className: "col-start-1 row-start-2 h-36 w-10 sm:h-44" },
    { node: <span className={`${bar} h-full w-2`} />, className: "col-start-3 row-start-2 h-36 w-10 sm:h-44" },
    { node: <span className={`${bar} h-2 w-full`} />, className: "col-start-2 row-start-3 h-10 w-36 sm:w-44" },
  ];

  const steps: LessonStep[] = [
    ...c.t1.questions.map(
      (question, k): LessonStep => ({
        task: 1,
        part: c.t1.parts[k],
        title: c.t1.title,
        hint: c.t1.hint,
        success: c.t1.success[k],
        render: (api) => (
          <ChoiceStep
            figure={<Flag label={c.flag} className="w-full max-w-sm" />}
            question={question}
            options={c.t1.options[k]}
            answer={c.t1.answers[k]}
            fail={c.t1.fail}
            api={api}
          />
        ),
      }),
    ),
    {
      task: 3,
      ...c.t3,
      render: (api) => (
        <PaintStep
          beads
          paints={(["orange", "blue", "green"] as const).map((color, i) => ({ color, label: c.t3.paints[i] }))}
          targets={beads.map((want, i) => ({ shape: "circle", want, label: `${c.t3.bead} ${i + 1}` }))}
          fail={c.t3.fail}
          api={api}
        />
      ),
    },
    {
      ...c.sides,
      render: (api) => (
        <TapStep
          items={sides.map((s, i) => ({ ...s, label: c.sides.labels[i] }))}
          asks={[1, 2, 0, 3].map((answer, k) => ({ text: c.sides.asks[k], answer }))}
          layout="grid grid-cols-[auto_auto_auto] grid-rows-[auto_auto_auto] place-content-center gap-1"
          fail={c.sides.fail}
          api={api}
        />
      ),
    },
    {
      task: 5,
      ...c.t5,
      render: (api) => (
        <ArrangeStep
          items={[shape("square", "blue"), shape("circle", "red"), shape("triangle", "green")].map((p, i) => ({
            node: <Picture pic={p} className="size-full" />,
            label: c.t5.names[i],
          }))}
          order={[2, 0, 1]}
          first={c.t5.first}
          last={c.t5.last}
          fail={c.t5.fail}
          api={api}
        />
      ),
    },
    {
      task: 6,
      ...c.t6,
      render: (api) => <ArrowsStep boxes={5} right={2} left={3} check={labels.check} fail={c.t6.fail} api={api} />,
    },
  ];

  return <LessonPlayer eyebrow={c.eyebrow} title={c.title} bookPages="8–9" steps={steps} labels={labels} backHref={backHref} />;
}
