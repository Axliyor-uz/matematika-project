import { beforeEach, describe, expect, it } from "vitest";
import { handwrite } from "../ink/glyphs";
import { recognizeLines } from "../recognition";
import { selectPage, useBoard } from "./store";
import { BOARD_VERSION, migrate, type Stroke } from "./types";

const stroke = (id: string, x = 0): Stroke => ({ id, points: [[x, 0, 0.5], [x + 10, 10, 0.5]], color: "ink", width: 3, kind: "pen" });
const strokes = () => selectPage(useBoard.getState()).strokes;

beforeEach(() => {
  useBoard.getState().load({ version: BOARD_VERSION, theme: "dark", pages: [{ id: "p1", strokes: [], widgets: [], view: { x: 0, y: 0, k: 1 } }], activePage: "p1", pins: [] });
});

describe("board store", () => {
  it("undo and redo walk through edits", () => {
    const s = useBoard.getState();
    s.addStroke(stroke("a"));
    s.addStroke(stroke("b"));
    expect(strokes().map((x) => x.id)).toEqual(["a", "b"]);
    useBoard.getState().undo();
    expect(strokes().map((x) => x.id)).toEqual(["a"]);
    useBoard.getState().redo();
    expect(strokes()).toHaveLength(2);
  });
  it("a new edit clears the redo stack", () => {
    const s = useBoard.getState();
    s.addStroke(stroke("a"));
    useBoard.getState().undo();
    useBoard.getState().addStroke(stroke("b"));
    useBoard.getState().redo();
    expect(strokes().map((x) => x.id)).toEqual(["b"]);
  });
  it("moves and scales the selection, and one checkpoint makes the whole drag one undo step", () => {
    const s = useBoard.getState();
    s.addStroke(stroke("a"));
    useBoard.getState().setSelection({ strokes: ["a"], widgets: [] });
    useBoard.getState().checkpoint();
    for (let i = 0; i < 5; i++) useBoard.getState().moveSelection(2, 0);
    expect(strokes()[0].points[0][0]).toBe(10);
    useBoard.getState().scaleSelection(2, 0, 0);
    expect(strokes()[0].points[1][0]).toBe(40);
    useBoard.getState().undo();
    expect(strokes()[0].points[0][0]).toBe(0);
  });
  it("deletes the selection", () => {
    const s = useBoard.getState();
    s.addStroke(stroke("a"));
    s.addStroke(stroke("b"));
    useBoard.getState().setSelection({ strokes: ["a"], widgets: [] });
    useBoard.getState().removeSelection();
    expect(strokes().map((x) => x.id)).toEqual(["b"]);
  });
  it("keeps a separate page per tab and never closes the last one", () => {
    useBoard.getState().addPage();
    expect(useBoard.getState().pages).toHaveLength(2);
    const [first] = useBoard.getState().pages;
    useBoard.getState().removePage(useBoard.getState().activePage);
    expect(useBoard.getState().pages).toEqual([first]);
    useBoard.getState().removePage(first.id);
    expect(useBoard.getState().pages).toHaveLength(1);
  });
});

describe("saved boards", () => {
  it("migrate accepts a valid board and rejects junk", () => {
    const board = { version: BOARD_VERSION, theme: "light", pages: [{ id: "x", strokes: [], widgets: [], view: { x: 0, y: 0, k: 1 } }], activePage: "missing", pins: [] };
    expect(migrate(board)?.activePage).toBe("x");
    expect(migrate({ ...board, version: 99 })).toBeNull();
    expect(migrate(null)).toBeNull();
    expect(migrate({ version: BOARD_VERSION, pages: [] })).toBeNull();
  });
});

describe("demo handwriting", () => {
  it("writes tagged strokes that the demo recognizer reads back, one line per text", async () => {
    const a = handwrite("y = x² − 3", 0, 0, 3, "ink", "y = x^2 - 3", "a");
    const b = handwrite("y = A sin x + B", 0, 120, 3, "ink", "y = A \\sin x + B", "b");
    const lines = await recognizeLines([...a.strokes, ...b.strokes], "en");
    expect(lines.map((l) => l.result?.latex)).toEqual(["y = x^2 - 3", "y = A \\sin x + B"]);
    expect(lines.every((l) => (l.result?.confidence ?? 0) > 0.9)).toBe(true);
  });
  it("real handwriting without a server falls through to an error, not a crash", async () => {
    const lines = await recognizeLines([stroke("z")], "en");
    expect(lines[0].result).toBeNull();
    expect(lines[0].error).not.toBeNull();
  });
});
