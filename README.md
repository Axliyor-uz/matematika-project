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

## Deploy

Vercel, zero config: import the repository, framework preset **Next.js**, no environment variables needed.
