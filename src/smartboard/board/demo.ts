import { selectPage, useBoard } from "./store";
import { fitContent } from "./actions";
import type { GraphWidget, InkPoint, SolidWidget, Stroke } from "./types";
import { handwrite } from "../ink/glyphs";
import { cubePresets, makeSolid } from "../geometry/polyhedron";
import { planeFromPoints } from "../geometry/plane";
import { centroid } from "../geometry/vec";

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const id = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => { clearTimeout(id); reject(new DOMException("aborted", "AbortError")); }, { once: true });
  });

/** Eased animation helper: calls `step(0..1)` every frame for `ms`. */
async function tween(ms: number, signal: AbortSignal, step: (t: number) => void) {
  const start = performance.now();
  for (;;) {
    const t = Math.min(1, (performance.now() - start) / ms);
    step(t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    if (t >= 1) return;
    await sleep(16, signal);
  }
}

/** Shows strokes appearing point by point, as if drawn live (no history entries). */
async function inkIn(strokes: Stroke[], signal: AbortSignal, speed = 1) {
  for (const s of strokes) {
    const total = s.points.length;
    const frames = Math.max(2, Math.round((total / 5) / speed));
    for (let f = 1; f <= frames; f++) {
      const part: Stroke = { ...s, points: s.points.slice(0, Math.max(2, Math.ceil((total * f) / frames))) };
      const st = useBoard.getState();
      const rest = selectPage(st).strokes.filter((x) => x.id !== s.id);
      st.setStrokesLive([...rest, part]);
      await sleep(16, signal);
    }
  }
  useBoard.getState().checkpoint();
}

/** A wobbly line from a to b (the demo's "hand"). */
const line = (a: [number, number], b: [number, number], n = 14, seed = 0): InkPoint[] =>
  Array.from({ length: n + 1 }, (_, i) => [
    a[0] + ((b[0] - a[0]) * i) / n + Math.sin(i * 1.7 + seed) * 1.6,
    a[1] + ((b[1] - a[1]) * i) / n + Math.cos(i * 2.1 + seed) * 1.6,
    0.5,
  ]);

const ai = (detail: { open?: boolean; run?: string; confirm?: boolean }) => window.dispatchEvent(new CustomEvent("sb-ai", { detail }));

/**
 * The seeded demo, end to end: write two equations → lasso → recognize → plot → move the
 * sliders → sketch a cube → make it 3D → cut it into a regular hexagon (120°) → rotate it.
 * It drives the same store and the same AI helper a user would, so it also works as a smoke test.
 */
export async function runDemo(size: { w: number; h: number }, signal: AbortSignal) {
  const st = useBoard.getState();
  st.clearPage();
  st.setTool("pen");
  st.setColor("ink");
  st.setSelection({ strokes: [], widgets: [] });
  st.setView({ x: 0, y: 0, k: 1 });
  const originX = 70;

  try {
    // 1. Handwrite the two equations.
    const l1 = handwrite("y = x² − 3", originX, 130, 3.2, "ink", "y = x^2 - 3", "d1");
    const l2 = handwrite("y = A sin x + B", originX, 250, 3.2, "ink", "y = A \\sin x + B", "d2");
    await sleep(500, signal);
    await inkIn(l1.strokes, signal);
    await sleep(300, signal);
    await inkIn(l2.strokes, signal);
    await sleep(700, signal);

    // 2. Lasso both and ask the AI helper to recognize them.
    useBoard.getState().setTool("lasso");
    useBoard.getState().setSelection({ strokes: [...l1.strokes, ...l2.strokes].map((s) => s.id), widgets: [] });
    await sleep(900, signal);
    ai({ open: true });
    await sleep(700, signal);
    ai({ run: "recognize" });
    await sleep(2600, signal); // the confirmation chip is visible here
    ai({ confirm: true });
    await sleep(600, signal);
    fitContent(size.w, size.h);

    // 3. Move the sliders: the curves follow live.
    const graph = () => selectPage(useBoard.getState()).widgets.find((w): w is GraphWidget => w.type === "graph");
    const setParam = (name: string, value: number) => {
      const g = graph();
      if (g?.params[name]) useBoard.getState().updateWidget(g.id, { params: { ...g.params, [name]: { ...g.params[name], value } } });
    };
    await tween(1400, signal, (t) => setParam("A", 1 + 2 * t));
    await tween(1200, signal, (t) => setParam("B", 1 - 2.5 * t));
    await tween(1000, signal, (t) => setParam("A", 3 - 1.8 * t));
    await sleep(500, signal);

    // 4. Sketch a cube beside the graph.
    const g = graph();
    const gx = g ? g.x + g.w + 90 : 700;
    const gy = g ? g.y + 40 : 120;
    useBoard.getState().setTool("pen");
    useBoard.getState().setSelection({ strokes: [], widgets: [] });
    const front: [number, number][] = [[gx, gy + 90], [gx + 130, gy + 90], [gx + 130, gy + 220], [gx, gy + 220]];
    const back = front.map(([x, y]): [number, number] => [x + 70, y - 60]);
    const sketch: Stroke[] = [
      { id: "c-front", points: [...front, front[0]].flatMap((p, i, a) => (i ? line(a[i - 1], p, 12, i) : [])), color: "ink", width: 3.2, kind: "pen" },
      { id: "c-back", points: [...back, back[0]].flatMap((p, i, a) => (i ? line(a[i - 1], p, 12, i + 4) : [])), color: "ink", width: 3.2, kind: "pen" },
      ...front.map((p, i): Stroke => ({ id: `c-link${i}`, points: line(p, back[i], 10, i + 9), color: "ink", width: 3.2, kind: "pen" })),
    ];
    fitContent(size.w, size.h);
    await inkIn(sketch, signal, 1.4);
    await sleep(600, signal);

    // 5. Lasso the sketch, AI → Make 3D.
    useBoard.getState().setTool("lasso");
    useBoard.getState().setSelection({ strokes: sketch.map((s) => s.id), widgets: [] });
    await sleep(800, signal);
    ai({ open: true });
    await sleep(700, signal);
    ai({ run: "make3d" });
    await sleep(900, signal);
    fitContent(size.w, size.h);
    await sleep(1200, signal);

    // 6. Draw a line across the cube; it becomes the regular-hexagon cutting plane (snapped to the vertices/midpoints).
    const solid = () => selectPage(useBoard.getState()).widgets.find((w): w is SolidWidget => w.type === "solid");
    const cube = solid();
    if (cube) {
      useBoard.getState().setTool("pen");
      const cut: Stroke = { id: "demo-cut", points: line([cube.x + cube.w * 0.2, cube.y + cube.h * 0.3], [cube.x + cube.w * 0.55, cube.y + cube.h * 0.75], 18), color: "#ff7a59", width: 4, kind: "pen" };
      await inkIn([cut], signal, 1.2);
      await sleep(250, signal);
      const rest = selectPage(useBoard.getState()).strokes.filter((s) => s.id !== cut.id);
      useBoard.getState().setStrokesLive(rest);
      const pts = cubePresets(makeSolid("cube")).hexagon;
      const plane = planeFromPoints(...pts);
      if (plane) useBoard.getState().updateWidget(cube.id, { plane: { p: centroid(pts), n: plane.n } });
      await sleep(2200, signal);

      // 7. Rotate the shape: the plane lives in the shape's own frame, so the section stays correct.
      await tween(1800, signal, (t) => {
        const a = t * 1.1; // radians about the vertical axis
        useBoard.getState().updateWidget(cube.id, { quat: [0, 0, Math.sin(a / 2), Math.cos(a / 2)] });
      });
    }
  } catch (e) {
    if (!(e instanceof DOMException && e.name === "AbortError")) throw e;
  } finally {
    ai({ open: false });
  }
}
