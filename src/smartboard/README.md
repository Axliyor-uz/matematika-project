# Smart Math Board

A web board where a student or teacher writes or sketches with a mouse, finger or stylus, and the
ink becomes live, interactive maths: equations turn into graphs with sliders, a cube sketch turns
into a 3D wireframe that can be cut by a plane, with the cross-section flattened beside it.

Route: **`/uz/board`**, `/ru/board`, `/en/board` (full screen, no site header). It is also in the site search.

## Run it

```bash
npm run dev      # http://localhost:3000/uz/board
npm test         # Vitest: geometry, math, recognition, store (69 tests)
npm run build
```

Press the **▶ Play demo** button (or "See a demo" on an empty board). It writes `y = x² − 3` and
`y = A sin x + B`, lassoes them, recognizes them, plots them, moves the A and B sliders, sketches a
cube, makes it 3D, cuts it into a regular hexagon (all angles 120°) and rotates it. The demo uses the
same store and the same AI menu a person would use.

### Environment variables

| Variable | Needed for | Default |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | Reading **real** handwriting (`/api/recognize`) and the AI "Explain step" (`/api/explain`). **Server only**, never sent to the browser. | none: the routes answer `501 no_key` |
| `LLM_MODEL` | Which Claude model those routes call | `claude-sonnet-5-5` |
| `NEXT_PUBLIC_RECOGNIZER` | `vision` (default) or `myscript` (stub, see below) | `vision` |

Without a key everything still works except reading unseeded handwriting: the confirmation chip says so
and opens a typing box ("Type it instead"). **Type an equation** (the ƒ button) plots a formula directly.
"Explain step" falls back to an offline summary (roots, extrema, crossings, slider hint).

Shared links are stored as JSON files in `.data/boards/` (git-ignored). That suits a single server;
on serverless hosts replace the two functions in `src/app/api/boards` with a database or blob store.

## What it does

- **Board**: infinite canvas (wheel / pinch zoom, space / middle-button / hand-tool pan), pen,
  highlighter, eraser (whole stroke or partial), lasso, select / move / scale / delete, text box,
  undo / redo (Ctrl+Z, Ctrl+Shift+Z), multi-page tabs, dark chalkboard and light paper themes,
  autosave (localStorage), PNG and PDF export, read-only share link, collapsible pinned side panel.
  Pen input ignores touch while a stylus is in use (palm rejection); two fingers pinch / pan.
  Shortcuts: V select, P pen, H highlighter, E eraser, L lasso, T text, Ctrl+A select all, Del delete.
- **Graphs**: type or recognize `y = x² − 3`, `y = A sin x + B`, `f(x) = …`, `\frac`, `\sqrt`, `\begin{cases}`,
  inequalities (`y > x^2` is shaded). Every free letter becomes a slider (min / max editable, ▶ animates it).
  Pan, zoom, asymptotes are not joined across, hover readout, roots / extrema / intersections marked.
- **3D**: cube (draw one, or pick), cuboid, tetrahedron, square pyramid, triangular prism. Letters
  A…D₁, dashed hidden edges, rotation gizmo (coloured rings), orbit, snap points (vertices, midpoints,
  thirds), measure distance / angle, edge length `a`.
- **Cutting plane**: ready-made cube sections (triangle, rectangle, pentagon, regular hexagon), three
  picked points, or a straight pen line across the shape. The section is shaded, lifted beside the shape
  with its angles, and drawn flat in the panel with angles, side lengths, area and its name.
  The gizmo can rotate the shape (the section stays correct) or the plane itself (the section updates live).
- **AI menu** (round button): Recognize math, Plot, Make 3D, Clean up shape, Explain step. They act on the
  lasso selection, or on the whole page when nothing is selected.
- **i18n**: uz (default), ru, en in `src/smartboard/i18n/`.

## Architecture

```
src/smartboard/
  board/        types (versioned JSON model), zustand store, SmartBoard shell, toolbar, side panel,
                actions (AI helper actions), export (PNG/PDF), pins, demo script
  ink/          InkBoard (canvases + pointer input), perfect-freehand rendering, hit tests, demo glyph font
  math/         normalize (LaTeX/unicode → mathjs text), parse (safe, no eval), sample, analyze   [pure, tested]
  geometry/     vec, plane, polyhedron, section (cut a convex solid), snapPlane                    [pure, tested]
  recognition/  MathRecognizer interface + providers, line grouping, $1 shapes, cube heuristic
  widgets/      GraphWidget + plotter (canvas), SolidWidget (react-three-fiber), SectionPanel, text, factory
  ai/           AiLayer: radial menu, confirmation chip (KaTeX), explain panel, solid picker
  i18n/         uz / ru / en
src/app/api/    recognize, explain (LLM proxy, key stays here), boards (save / load), _lib (rate limit)
src/app/[lang]/(play)/board/page.tsx
```

**Data model.** A `Board` is plain JSON: `{ version, theme, pages[], activePage, pins[] }`; a page holds
`strokes` and `widgets` (`graph | solid | text`) plus its own view. Bump `BOARD_VERSION` and add a step to
`migrate()` when the shape changes.

**Layers.** Ink is drawn on a canvas under the widgets; widgets are DOM boxes that follow pan / zoom while
their controls keep a fixed, touch-sized scale. Only the *select* tool talks to widgets; every other tool
draws, erases or pans straight through them. That is why a pen line across a cube cuts it.

**Safety.** Formulas go through our normalizer, then mathjs *parse* (never `eval`), then a check of the
syntax tree against an allow-list (numbers, symbols, arithmetic, a fixed set of functions, ternaries).
Assignment, indexing, objects, strings, `import(...)` and unknown functions are rejected before compiling.

**The cut.** `geometry/section.ts`: signed distance of each vertex to the plane → each edge contributes
its crossing point (t = sₐ / (sₐ − s_b)) and any vertex lying in the plane → merge duplicates → sort the
points by angle around their centroid in the plane's own 2D basis → angles, side lengths, area (shoelace)
and polygon name. One point = grazing a vertex, two = running along an edge. The plane is stored in the
*solid's* coordinates, so rotating the shape can never desynchronise the section.

**Recognition never blocks drawing.** `recognizeLines` groups strokes into lines, runs each line through
the providers in parallel and returns per-line results or errors; the UI shows a "Reading…" state.

## Adding a recognizer

1. Implement `MathRecognizer` (`recognition/types.ts`): `recognize({ image, strokes, locale })` →
   `{ latex, ascii, confidence }` (0..1). Throw `RecognizerError("unavailable" | "rate_limited" | "failed")`.
2. Return it from `getRecognizer()` in `recognition/index.ts`, e.g. behind another `NEXT_PUBLIC_RECOGNIZER` value.
3. Keep provider keys on the server: have the recognizer call a route under `src/app/api/`.

Below 0.6 confidence the chip shows "I'm not sure. Best guess:" with **Type it instead**.
`recognition/myscript.ts` is only a placeholder that reports "unavailable"; MyScript is a paid service
and its server route is not implemented.

## Adding a solid

1. In `geometry/polyhedron.ts` write a function returning a `Polyhedron` (vertices, textbook labels,
   faces as vertex-index loops; edges are derived). Add its id to `SOLID_IDS` and to `makeSolid`.
2. Add its name under `solid.names` in the three dictionaries (`i18n/en.ts`, `ru.ts`, `uz.ts`).
3. Add a test in `geometry/geometry.test.ts`. Sections, snap points and the picker work with any convex solid.

## Known limits

- Real handwriting needs `ANTHROPIC_API_KEY`; that path could not be exercised without a key. The request
  shape, JSON validation, 501 / 429 handling and the chip are tested, the model's reading quality is not.
- Cube recognition is a heuristic (three families of edge directions, ≥ 8 segments). Other sketches are
  not recognized as solids: the AI menu offers a shape picker instead. Cylinder and sphere are not implemented.
- A pen line across a solid cuts with the plane through the eye and the line (snapped to a vertex /
  midpoint plane when close), so it is exact only for planes seen edge-on from the current camera.
  Presets and three-point planes are exact.
- Shared links use a disk folder; no database, accounts or live collaboration.
- The shape recogniser handles line, circle / ellipse, triangle and rectangle.
