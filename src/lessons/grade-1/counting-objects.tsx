"use client";

import type { Locale } from "@/i18n/config";
import type { LessonProps } from "@/lessons";
import { LessonPlayer, type LessonStep } from "@/components/lesson/lesson-player";
import { bookDeep } from "@/components/lesson/places";
import { Picture } from "@/components/lesson/picture";
import { ArrangeStep } from "@/components/lesson/steps/arrange-step";
import { ChoiceStep } from "@/components/lesson/steps/choice-step";
import { CountStep } from "@/components/lesson/steps/count-step";
import { TapStep } from "@/components/lesson/steps/tap-step";
import { thing, type Color, type Pic, type Thing } from "@/games/grade-1/pic";
import { Stump, ToyPyramid, Train } from "./figures";

/*
 * 1-sinf, I qism · 4-dars. Predmetlar sanogʻi (darslik, 10–11-betlar).
 * Tayanch soʻzlar: bir, ikki, uch, toʻrt, besh, olti, yetti, sakkiz, toʻqqiz.
 */

const copy = {
  uz: {
    eyebrow: "4-dars",
    parts: ["a", "b", "d"],
    title: "Predmetlar sanogʻi",
    t1: {
      title: "Sabzavotlar soni qancha boʻlsa, kataklarga shuncha tayoqcha chizing.",
      hint: "Sabzavotlarni bosib sanang, keyin kataklarga tayoqcha chizing.",
      success: "Kartoshka — 6 ta, sabzi — 4 ta, bodring — 7 ta.",
      fail: "Yana bir bor sanang: har bir sabzavotga bitta tayoqcha.",
      questions: ["Kartoshkalarni sanang.", "Sabzilarni sanang.", "Bodringlarni sanang."],
      names: ["kartoshka", "sabzi", "bodring"],
    },
    t2: {
      title: "Rasmlar asosida hikoya tuzish uchun narsalarni qanday tartibda joylashtirish kerak?",
      hint: "Avval nima boʻladi, keyin-chi? Rasmlarni tartib bilan bosing.",
      success: "Koʻchat → daraxt → olma → olma pirogi.",
      fail: "Oʻylab koʻring: avval koʻchat ekiladi, undan daraxt oʻsadi.",
      names: ["pirog", "koʻchat", "olma", "daraxt"],
    },
    t3: {
      title: "Qoʻgʻirchoq (matroshka)larni qanday tartibda yigʻish kerak?",
      hint: "Eng kichik qoʻgʻirchoqdan boshlab bosing.",
      success: "Har bir qoʻgʻirchoq oʻzidan kattarogʻining ichiga joylanadi.",
      fail: "Qolgan qoʻgʻirchoqlar orasidan eng kichigini toping.",
      label: "Qoʻgʻirchoq",
      first: "eng kichik",
      last: "eng katta",
    },
    t4: {
      title: "Qizcha poyezdning chap tomonidan uchinchi vagonda, bola esa oʻng tomonidan uchinchi vagonda ketyapti.",
      hint: "Vagonlarni sanab, kerakli vagonni bosing.",
      success: "Qizcha — chapdan uchinchi, bola — oʻngdan uchinchi vagonda.",
      fail: "Vagonlarni aytilgan tomondan boshlab sanang: birinchi, ikkinchi, uchinchi.",
      car: "vagon",
      left: "chap",
      right: "oʻng",
      asks: ["Qizchaning vagonini toping: chap tomondan uchinchi vagon.", "Bolaning vagonini toping: oʻng tomondan uchinchi vagon."],
    },
    t4b: {
      title: "Ular orasida nechta vagon bor?",
      hint: "Qizcha va bola orasidagi vagonlarni sanang.",
      question: "Qizcha va bola orasida nechta vagon bor?",
      success: "Qizcha va bola orasida 3 ta vagon bor.",
      fail: "Faqat qizcha va bola orasidagi vagonlarni sanang.",
      train: "Poyezd: qizcha — chapdan uchinchi, bola — oʻngdan uchinchi vagonda.",
    },
    t4d: {
      title: "Agar qizcha chap tomondan beshinchi vagonda, bola esa oʻng tomondan beshinchi vagonda ketayotgan boʻlsa-chi?",
      hint: "Chapdan beshinchi va oʻngdan beshinchi vagonni toping.",
      question: "Ular orasida nechta vagon bor?",
      options: ["0 — ular bitta vagonda", "1 ta", "2 ta"],
      success: "Chapdan beshinchi va oʻngdan beshinchi — bu bitta vagon. Ular birga ketyapti!",
      fail: "9 ta vagonni chapdan va oʻngdan sanang: beshinchi vagon qaysi?",
      train: "Toʻqqizta vagonli poyezd",
    },
    t5: {
      title: "Koptok va piramidalarni sanang. Sanayotganda adashmang!",
      hint: "Faqat aytilgan narsalarni bosib sanang, keyin sonni tanlang.",
      success: "Piramidalar — 7 ta, koptoklar — 4 ta.",
      fail: "Sanashda adashdingiz. Yana bir bor sanang.",
      questions: ["Piramidalarni sanang.", "Koptoklarni sanang."],
      names: ["piramida", "koptok"],
    },
    t6: {
      title: "Daraxtning yoshi uning halqalari sonidan aniqlanadi. Bu daraxt necha yillik edi?",
      hint: "Halqalarni sanang: har bir halqa — bir yil.",
      question: "Halqalar nechta?",
      success: "Daraxt 7 yillik edi.",
      fail: "Halqalarni chetidan oʻrtasiga qarab sanang.",
    },
  },
  ru: {
    eyebrow: "Урок 4",
    parts: ["а", "б", "в"],
    title: "Счёт предметов",
    t1: {
      title: "Сколько овощей, столько палочек нарисуйте в клетках.",
      hint: "Посчитайте овощи, нажимая на них, потом нарисуйте палочки в клетках.",
      success: "Картофелин — 6, морковок — 4, огурцов — 7.",
      fail: "Посчитайте ещё раз: на каждый овощ — одна палочка.",
      questions: ["Посчитайте картофелины.", "Посчитайте морковки.", "Посчитайте огурцы."],
      names: ["картофелина", "морковка", "огурец"],
    },
    t2: {
      title: "В каком порядке нужно расположить картинки, чтобы получился рассказ?",
      hint: "Что бывает сначала, а что потом? Нажимайте на картинки по порядку.",
      success: "Росток → дерево → яблоко → яблочный пирог.",
      fail: "Подумайте: сначала сажают росток, из него вырастает дерево.",
      names: ["пирог", "росток", "яблоко", "дерево"],
    },
    t3: {
      title: "В каком порядке нужно собрать матрёшек?",
      hint: "Начните с самой маленькой матрёшки.",
      success: "Каждая матрёшка помещается в ту, что больше неё.",
      fail: "Найдите самую маленькую из оставшихся матрёшек.",
      label: "Матрёшка",
      first: "самая маленькая",
      last: "самая большая",
    },
    t4: {
      title: "Девочка едет в третьем вагоне поезда слева, а мальчик — в третьем вагоне справа.",
      hint: "Посчитайте вагоны и нажмите на нужный.",
      success: "Девочка — в третьем вагоне слева, мальчик — в третьем справа.",
      fail: "Считайте вагоны с названной стороны: первый, второй, третий.",
      car: "вагон",
      left: "слева",
      right: "справа",
      asks: ["Найдите вагон девочки: третий вагон слева.", "Найдите вагон мальчика: третий вагон справа."],
    },
    t4b: {
      title: "Сколько вагонов между ними?",
      hint: "Посчитайте вагоны между девочкой и мальчиком.",
      question: "Сколько вагонов между девочкой и мальчиком?",
      success: "Между девочкой и мальчиком 3 вагона.",
      fail: "Считайте только вагоны между девочкой и мальчиком.",
      train: "Поезд: девочка — в третьем вагоне слева, мальчик — в третьем справа.",
    },
    t4d: {
      title: "А если девочка едет в пятом вагоне слева, а мальчик — в пятом вагоне справа?",
      hint: "Найдите пятый вагон слева и пятый вагон справа.",
      question: "Сколько вагонов между ними?",
      options: ["0 — они в одном вагоне", "1", "2"],
      success: "Пятый слева и пятый справа — это один и тот же вагон. Они едут вместе!",
      fail: "Посчитайте 9 вагонов слева и справа: какой вагон пятый?",
      train: "Поезд из девяти вагонов",
    },
    t5: {
      title: "Посчитайте мячи и пирамидки. Не ошибитесь при счёте!",
      hint: "Нажимайте только на названные предметы, потом выберите число.",
      success: "Пирамидок — 7, мячей — 4.",
      fail: "При счёте вы ошиблись. Посчитайте ещё раз.",
      questions: ["Посчитайте пирамидки.", "Посчитайте мячи."],
      names: ["пирамидка", "мяч"],
    },
    t6: {
      title: "Возраст дерева определяют по числу его колец. Сколько лет было этому дереву?",
      hint: "Посчитайте кольца: каждое кольцо — один год.",
      question: "Сколько колец?",
      success: "Дереву было 7 лет.",
      fail: "Считайте кольца от края к середине.",
    },
  },
  en: {
    eyebrow: "Lesson 4",
    parts: ["a", "b", "c"],
    title: "Counting objects",
    t1: {
      title: "Draw as many sticks in the boxes as there are vegetables.",
      hint: "Tap the vegetables to count them, then draw the sticks in the boxes.",
      success: "Potatoes — 6, carrots — 4, cucumbers — 7.",
      fail: "Count once more: one stick for each vegetable.",
      questions: ["Count the potatoes.", "Count the carrots.", "Count the cucumbers."],
      names: ["potato", "carrot", "cucumber"],
    },
    t2: {
      title: "In what order should the pictures go to tell a story?",
      hint: "What happens first, and what next? Tap the pictures in order.",
      success: "Seedling → tree → apple → apple pie.",
      fail: "Think: first a seedling is planted, and a tree grows from it.",
      names: ["pie", "seedling", "apple", "tree"],
    },
    t3: {
      title: "In what order should the nesting dolls be put together?",
      hint: "Start with the smallest doll.",
      success: "Each doll fits inside the one that is bigger.",
      fail: "Find the smallest of the dolls that are left.",
      label: "Doll",
      first: "smallest",
      last: "biggest",
    },
    t4: {
      title: "A girl rides in the third car of the train from the left, and a boy in the third car from the right.",
      hint: "Count the cars and tap the right one.",
      success: "The girl is in the third car from the left, the boy in the third from the right.",
      fail: "Count the cars from the side that is named: first, second, third.",
      car: "car",
      left: "left",
      right: "right",
      asks: ["Find the girl's car: the third car from the left.", "Find the boy's car: the third car from the right."],
    },
    t4b: {
      title: "How many cars are between them?",
      hint: "Count the cars between the girl and the boy.",
      question: "How many cars are between the girl and the boy?",
      success: "There are 3 cars between the girl and the boy.",
      fail: "Count only the cars between the girl and the boy.",
      train: "The train: the girl in the third car from the left, the boy in the third from the right.",
    },
    t4d: {
      title: "And if the girl rides in the fifth car from the left, and the boy in the fifth car from the right?",
      hint: "Find the fifth car from the left and the fifth car from the right.",
      question: "How many cars are between them?",
      options: ["0 — they are in the same car", "1", "2"],
      success: "The fifth from the left and the fifth from the right is the same car. They ride together!",
      fail: "Count the 9 cars from the left and from the right: which car is the fifth?",
      train: "A train of nine cars",
    },
    t5: {
      title: "Count the balls and the pyramids. Don't get mixed up!",
      hint: "Tap only the things that are named, then choose the number.",
      success: "Pyramids — 7, balls — 4.",
      fail: "You got mixed up. Count once more.",
      questions: ["Count the pyramids.", "Count the balls."],
      names: ["pyramid", "ball"],
    },
    t6: {
      title: "The age of a tree is told by the number of its rings. How old was this tree?",
      hint: "Count the rings: each ring is one year.",
      question: "How many rings are there?",
      success: "The tree was 7 years old.",
      fail: "Count the rings from the edge to the middle.",
    },
  },
} satisfies Record<Locale, unknown>;

const vegetables: [Thing, number][] = [
  ["potato", 6],
  ["carrot", 4],
  ["cucumber", 7],
];
const story: Pic[] = [thing("pie"), thing("seedling"), thing("apple"), { kind: "tree", height: 1 }];
const dolls = [0.55, 1, 0.3, 0.8, 0.42];
const cars: Color[] = ["blue", "yellow", "green", "red", "blue", "yellow", "green", "red", "blue"];
/** Pyramids (true) and balls (false), as in the textbook's row. */
const toys = [true, false, false, true, true, true, false, true, false, true, true];

export function CountingObjects({ locale, backHref, labels }: LessonProps) {
  const c = bookDeep(copy[locale]);

  const steps: LessonStep[] = [
    {
      task: 1,
      ...c.t1,
      render: (api) => (
        <CountStep
          sticks
          rounds={vegetables.map(([t, n], k) => ({
            question: c.t1.questions[k],
            answer: n,
            items: Array.from({ length: n }, () => ({ node: <Picture pic={thing(t)} className="size-full" />, label: c.t1.names[k] })),
          }))}
          check={labels.check}
          fail={c.t1.fail}
          api={api}
        />
      ),
    },
    {
      task: 2,
      ...c.t2,
      render: (api) => (
        <ArrangeStep
          items={story.map((p, i) => ({ node: <Picture pic={p} className="size-full" />, label: c.t2.names[i] }))}
          order={[1, 3, 2, 0]}
          fail={c.t2.fail}
          api={api}
        />
      ),
    },
    {
      task: 3,
      ...c.t3,
      render: (api) => (
        <ArrangeStep
          items={dolls.map((scale, i) => ({ node: <Picture pic={thing("doll", scale)} className="size-full" />, label: `${c.t3.label} ${i + 1}` }))}
          order={dolls.map((_, i) => i).sort((a, b) => dolls[a] - dolls[b])}
          first={c.t3.first}
          last={c.t3.last}
          tileClass="size-16 sm:size-24"
          fail={c.t3.fail}
          api={api}
        />
      ),
    },
    {
      task: 4,
      part: c.parts[0],
      ...c.t4,
      render: (api) => (
        <TapStep
          scene={
            <div className="flex w-full justify-between text-sm font-extrabold text-ink-3 sm:text-base">
              <span>← {c.t4.left}</span>
              <span>{c.t4.right} →</span>
            </div>
          }
          items={cars.map((color, i) => ({ node: <Picture pic={{ kind: "car", color }} className="w-full" />, label: `${c.t4.car} ${i + 1}` }))}
          asks={[
            { text: c.t4.asks[0], answer: 2, mark: <Picture pic={thing("girl")} className="w-full" /> },
            { text: c.t4.asks[1], answer: 6, mark: <Picture pic={thing("boy")} className="w-full" /> },
          ]}
          layout="grid grid-cols-9 items-end gap-1 pt-4 sm:gap-2"
          tileClass="w-full p-0.5 sm:p-1"
          fail={c.t4.fail}
          api={api}
        />
      ),
    },
    {
      task: 4,
      part: c.parts[1],
      ...c.t4b,
      render: (api) => (
        <ChoiceStep
          figure={<Train colors={cars} marks={{ 2: "girl", 6: "boy" }} label={c.t4b.train} />}
          question={c.t4b.question}
          options={["2", "3", "4"]}
          answer="3"
          fail={c.t4b.fail}
          api={api}
        />
      ),
    },
    {
      task: 4,
      part: c.parts[2],
      ...c.t4d,
      render: (api) => (
        <ChoiceStep
          figure={<Train colors={cars} label={c.t4d.train} />}
          question={c.t4d.question}
          options={c.t4d.options}
          answer={c.t4d.options[0]}
          fail={c.t4d.fail}
          api={api}
        />
      ),
    },
    {
      task: 5,
      ...c.t5,
      render: (api) => (
        <CountStep
          rounds={[true, false].map((pyramids, k) => ({
            question: c.t5.questions[k],
            answer: toys.filter((t) => t === pyramids).length,
            items: toys.map((isPyramid) => ({
              node: isPyramid ? <ToyPyramid className="size-full" /> : <Picture pic={thing("ball")} className="size-full" />,
              label: c.t5.names[isPyramid ? 0 : 1],
              target: isPyramid === pyramids,
              className: "size-12 sm:size-16",
            })),
          }))}
          check={labels.check}
          fail={c.t5.fail}
          api={api}
        />
      ),
    },
    {
      task: 6,
      ...c.t6,
      render: (api) => (
        <CountStep
          rounds={[{ question: c.t6.question, answer: 7, figure: <Stump rings={7} className="w-64 sm:w-80" /> }]}
          check={labels.check}
          fail={c.t6.fail}
          api={api}
        />
      ),
    },
  ];

  return <LessonPlayer eyebrow={c.eyebrow} title={c.title} bookPages="10–11" steps={steps} labels={labels} backHref={backHref} />;
}
