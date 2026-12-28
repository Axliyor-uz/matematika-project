# Matematika

Interactive math learning platform of the V.I. Romanovskiy Institute of Mathematics — school (grades 1–11) and university. Served in Uzbek (Latin); Russian and English dictionaries are kept for later.

Built with Next.js 16 (App Router, Cache Components), Tailwind CSS v4, shadcn/ui and motion.

## Develop

```bash
npm install
npm run dev     # http://localhost:3000
```

## Check before pushing

```bash
npm run lint
npx tsc --noEmit
npm run build
```






## Structure

```
src/
  app/[lang]/
    (landing)/   public pages: home, about, news, contact (simple header)
    (site)/      learning catalogue: school, university (section menus)
    teacher/     teacher area, signed in: home, profile, settings
    (play)/      full-screen lessons, workbook exercises and games (always light)
    (auth)/      sign in and sign up (role choice)
    (bare)/      role areas not built yet (student, parent): a back button only
  components/
    layout/      header, footer, nav, brand mark, theme switch, providers
    home/        home page sections
    catalog/     grade, topic and art cards for the catalogue pages
    auth/        login form, role cards
    account/     avatar, preview account, profile/settings frame
    info/        simple public page (about, news, contact)
    lesson/      lesson player, steps and figures
    games/       game player and games
    ui/          shadcn/ui primitives
  content/       grades, textbook topics and workbook exercises
  lessons/       interactive lessons per topic (grade-5/…)
  games/         game content per grade and skill
  i18n/          locales (config.ts: which are served) and dictionaries
  lib/           cn(), routes, roles
  proxy.ts       locale prefix and redirects
```

## SAT English Vocabularies

The English words of the SAT, on `/certificate/sat/vocab` and in the student and teacher areas.

- `src/content/sat/vocab/` — the data (56 sets, the source is in `SAT_SOURCE`) and the pure logic with its tests.
- `src/components/sat/vocab/` — the card on the SAT page, the words page, the page of a set and the full-screen practice.
- Every set has three steps, as in the book: the 25 words (`/vocab/st-01`), the passage (`/vocab/st-01/read`) and the quiz (`/vocab/st-01/quiz`).
  They work for all 56 sets. `reading.ts` finds the meaning of every marked word and every option, and the tests check all of them.
- `misprints.ts` corrects wrong forms in the marked words of the passages ("can *hampered*"). The data stays as it is in the book.
  `about.ts` has one line in Uzbek about every passage.
- The daily practice (`/vocab/practice`) teaches only sets where every word has `uzbek`, `partOfSpeech`, `ipa` and `tip`.
  To add finished sets, replace `data/sets/*.json`, `data/index.json` and `data/words.json` together: the tests check that they fit.
- Progress is kept in the browser (`localStorage`): `sat:vocab:v1` for the reviews, `sat:vocab:sets:v1` for the steps of the sets.

## Deploy

Vercel, zero config: import the repository, framework preset **Next.js**, no environment variables needed.
