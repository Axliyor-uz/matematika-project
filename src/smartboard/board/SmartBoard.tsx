"use client";

import "./board.css";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeftIcon, ArrowsInIcon, DownloadSimpleIcon, FunctionIcon, LinkSimpleIcon, MoonIcon, PlayIcon, PlusIcon, SidebarSimpleIcon, StopIcon, SunIcon, XIcon,
} from "@phosphor-icons/react";
import type { Locale } from "@/i18n/config";
import { AiLayer } from "../ai/AiLayer";
import { BoardI18n, useT } from "../i18n/context";
import { InkBoard } from "../ink/InkBoard";
import { checkEquation } from "../widgets/factory";
import { fitContent, plotEquations, viewCentre } from "./actions";
import { runDemo } from "./demo";
import { download, renderPage, toPdfBlob, toPngBlob } from "./export";
import { SidePanel } from "./SidePanel";
import { loadSaved, saveBoard, selectPage, toBoard, useBoard } from "./store";
import { Toolbar } from "./Toolbar";
import { migrate } from "./types";

export function SmartBoard({ locale }: { locale: Locale }) {
  return (
    <BoardI18n locale={locale}>
      <Shell locale={locale} />
    </BoardI18n>
  );
}

function Shell({ locale }: { locale: Locale }) {
  const t = useT();
  const stageRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 1000, h: 700 });
  const [toast, setToast] = useState<string | null>(null);
  const [menu, setMenu] = useState<"export" | "equation" | null>(null);
  const [demoRunning, setDemoRunning] = useState(false);
  const demoAbort = useRef<AbortController | null>(null);

  const theme = useBoard((s) => s.theme);
  const hydrated = useBoard((s) => s.hydrated);
  const readOnly = useBoard((s) => s.readOnly);
  const pages = useBoard((s) => s.pages);
  const activePage = useBoard((s) => s.activePage);
  const panelOpen = useBoard((s) => s.panelOpen);
  const empty = useBoard((s) => {
    const p = selectPage(s);
    return p.strokes.length === 0 && p.widgets.length === 0;
  });

  const say = useCallback((text: string) => {
    setToast(text);
    setTimeout(() => setToast((cur) => (cur === text ? null : cur)), 2800);
  }, []);

  // ---- measure the stage ---------------------------------------------------------
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // ---- load: shared link, else the autosaved board --------------------------------
  useEffect(() => {
    const store = useBoard.getState();
    const id = new URLSearchParams(window.location.search).get("share");
    const done = () => store.markHydrated();
    if (id && /^[a-f0-9]{12}$/.test(id)) {
      fetch(`/api/boards/${id}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((raw) => {
          const board = migrate(raw);
          if (board) store.load(board, true);
        })
        .catch(() => {})
        .finally(done);
    } else {
      const saved = loadSaved();
      if (saved) store.load(saved);
      done();
    }
  }, []);

  // ---- autosave ------------------------------------------------------------------------
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const unsubscribe = useBoard.subscribe((s) => {
      if (!s.hydrated || s.readOnly) return;
      clearTimeout(timer);
      timer = setTimeout(() => saveBoard(toBoard(useBoard.getState())), 600);
    });
    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  // ---- keyboard shortcuts ----------------------------------------------------------------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [contenteditable=true]")) return;
      const st = useBoard.getState();
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) st.redo();
        else st.undo();
      } else if (mod && e.key.toLowerCase() === "a") {
        // Select everything on the page (instead of the browser's text selection, which would break dragging).
        e.preventDefault();
        const p = selectPage(st);
        st.setSelection({ strokes: p.strokes.map((s) => s.id), widgets: p.widgets.map((w) => w.id) });
        if (st.tool !== "lasso" && st.tool !== "select") st.setTool("lasso");
      } else if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        st.redo();
      } else if (e.key === "Delete" || e.key === "Backspace") {
        if (!st.readOnly) st.removeSelection();
      } else if (e.key === "Escape") {
        st.setSelection({ strokes: [], widgets: [] });
        setMenu(null);
      } else if (!mod && !e.altKey && !st.readOnly) {
        const map = { v: "select", p: "pen", h: "highlighter", e: "eraser", l: "lasso", t: "text" } as const;
        const tool = map[e.key.toLowerCase() as keyof typeof map];
        if (tool) st.setTool(tool);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // ---- actions -----------------------------------------------------------------------------
  const exportAs = async (kind: "png" | "pdf") => {
    setMenu(null);
    const st = useBoard.getState();
    const canvas = renderPage(selectPage(st), st.theme);
    download(kind === "png" ? await toPngBlob(canvas) : await toPdfBlob(canvas), `smart-board.${kind}`);
  };

  const share = async () => {
    try {
      const res = await fetch("/api/boards", { method: "POST", body: JSON.stringify(toBoard(useBoard.getState())) });
      if (!res.ok) throw new Error(String(res.status));
      const { id } = (await res.json()) as { id: string };
      const url = `${window.location.origin}/${locale}/board?share=${id}`;
      await navigator.clipboard?.writeText(url).catch(() => {});
      say(`${t.top.shareDone}: ${url}`);
    } catch {
      say(t.top.shareFail);
    }
  };

  const startDemo = () => {
    if (demoRunning) return demoAbort.current?.abort();
    const ctrl = new AbortController();
    demoAbort.current = ctrl;
    setDemoRunning(true);
    useBoard.getState().setPanelOpen(false);
    void runDemo(size, ctrl.signal).finally(() => setDemoRunning(false));
  };

  const editCopy = () => {
    history.replaceState(null, "", `/${locale}/board`);
    useBoard.setState({ readOnly: false });
  };

  const reserveRight = panelOpen ? 256 : 0;

  return (
    <div className="sb-root fixed inset-0 flex flex-col" data-theme={theme}>
      <header className="z-30 flex h-14 shrink-0 items-center gap-1 border-b border-[var(--sb-line)] bg-[var(--sb-panel)] px-2">
        <Link href={`/${locale}`} className="sb-btn" aria-label={t.top.back} title={t.top.back}><ArrowLeftIcon size={22} /></Link>
        <h1 className="mr-2 hidden whitespace-nowrap text-base font-extrabold md:block">{t.title}</h1>

        <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto" role="tablist" aria-label={t.top.page}>
          {pages.map((p, i) => (
            <div key={p.id} className="flex items-center">
              <button
                type="button" role="tab" aria-selected={p.id === activePage}
                className={`sb-btn min-w-11 px-3 text-sm font-bold ${p.id === activePage ? "sb-btn-on" : ""}`} style={{ width: "auto" }}
                onClick={() => useBoard.getState().setActivePage(p.id)}
              >
                {i + 1}
              </button>
              {p.id === activePage && pages.length > 1 && !readOnly && (
                <button type="button" className="sb-btn-sm" aria-label={t.top.closePage} title={t.top.closePage} onClick={() => useBoard.getState().removePage(p.id)}><XIcon size={14} /></button>
              )}
            </div>
          ))}
          {!readOnly && (
            <button type="button" className="sb-btn" aria-label={t.top.newPage} title={t.top.newPage} onClick={() => useBoard.getState().addPage()}><PlusIcon size={20} /></button>
          )}
        </div>

        {!readOnly && (
          <div className="relative">
            <button type="button" className="sb-btn" aria-label={t.top.typeEq} title={t.top.typeEq} aria-expanded={menu === "equation"} onClick={() => setMenu(menu === "equation" ? null : "equation")}>
              <FunctionIcon size={22} />
            </button>
            {menu === "equation" && <TypeEquation onDone={() => setMenu(null)} size={size} />}
          </div>
        )}
        <button type="button" className={`sb-btn ${demoRunning ? "sb-btn-on" : ""}`} aria-label={demoRunning ? t.demo.stop : t.top.demo} title={demoRunning ? t.demo.stop : t.top.demo} onClick={startDemo}>
          {demoRunning ? <StopIcon size={22} weight="fill" /> : <PlayIcon size={22} weight="fill" />}
        </button>
        <button type="button" className="sb-btn" aria-label={t.top.fit} title={t.top.fit} onClick={() => fitContent(size.w, size.h, reserveRight)}><ArrowsInIcon size={22} /></button>
        <button
          type="button" className="sb-btn" aria-label={`${t.top.theme}: ${theme === "dark" ? t.top.light : t.top.dark}`} title={theme === "dark" ? t.top.light : t.top.dark}
          onClick={() => useBoard.getState().setTheme(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? <SunIcon size={22} /> : <MoonIcon size={22} />}
        </button>
        <div className="relative">
          <button type="button" className="sb-btn" aria-label={t.top.export} title={t.top.export} aria-expanded={menu === "export"} onClick={() => setMenu(menu === "export" ? null : "export")}>
            <DownloadSimpleIcon size={22} />
          </button>
          {menu === "export" && (
            <div className="absolute right-0 top-12 z-50 flex w-40 flex-col rounded-xl border border-[var(--sb-line)] bg-[var(--sb-panel)] p-1 shadow-xl">
              <button type="button" className="min-h-11 rounded-lg px-3 text-left font-semibold hover:bg-[var(--sb-hover)]" onClick={() => exportAs("png")}>{t.top.png}</button>
              <button type="button" className="min-h-11 rounded-lg px-3 text-left font-semibold hover:bg-[var(--sb-hover)]" onClick={() => exportAs("pdf")}>{t.top.pdf}</button>
            </div>
          )}
        </div>
        {!readOnly && <button type="button" className="sb-btn" aria-label={t.top.share} title={t.top.share} onClick={share}><LinkSimpleIcon size={22} /></button>}
        <button type="button" className={`sb-btn ${panelOpen ? "sb-btn-on" : ""}`} aria-label={t.top.panel} title={t.top.panel} aria-pressed={panelOpen} onClick={() => useBoard.getState().setPanelOpen(!panelOpen)}>
          <SidebarSimpleIcon size={22} />
        </button>
      </header>

      <div ref={stageRef} className="relative min-h-0 flex-1 overflow-hidden" style={{ visibility: hydrated ? "visible" : "hidden" }}>
        <InkBoard />
        <Toolbar />
        <AiLayer size={size} />
        <SidePanel width={size.w} />

        {empty && !readOnly && !demoRunning && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            {/* Only the button takes clicks: the text must not swallow strokes that start in the middle of an empty board. */}
            <div className="flex max-w-sm flex-col items-center gap-3 px-6 text-center opacity-80">
              <p className="text-lg font-semibold">{t.empty.hint}</p>
              <p className="text-sm opacity-80">{t.demo.intro}</p>
              <button type="button" data-widget-ui className="pointer-events-auto h-12 rounded-full bg-[#4da3ff] px-6 font-bold text-[#06101c]" onClick={startDemo}>{t.empty.demo}</button>
            </div>
          </div>
        )}

        {readOnly && (
          <div data-widget-ui className="absolute left-1/2 top-3 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[var(--sb-line)] bg-[var(--sb-panel)] py-1 pl-4 pr-1 shadow-lg">
            <span className="text-sm font-bold">{t.top.readOnly}</span>
            <button type="button" className="h-9 rounded-full bg-[#4da3ff] px-4 text-sm font-bold text-[#06101c]" onClick={editCopy}>{t.top.copy}</button>
          </div>
        )}

        {demoRunning && (
          <>
            {/* swallow input while the scripted demo is drawing */}
            <div className="absolute inset-0 z-[35]" aria-hidden />
            <div className="absolute left-1/2 top-3 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full bg-[#4da3ff] py-1 pl-4 pr-1 font-bold text-[#06101c] shadow-lg" role="status">
              {t.demo.running}
              <button type="button" className="h-9 rounded-full bg-black/20 px-4 text-sm" onClick={startDemo}>{t.demo.stop}</button>
            </div>
          </>
        )}

        {toast && (
          <div role="status" className="absolute bottom-24 left-1/2 z-50 max-w-[90%] -translate-x-1/2 break-all rounded-xl bg-black/80 px-4 py-2 text-sm font-semibold text-white shadow-lg">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}

/** Typed-input fallback: skip the handwriting and plot a formula straight away. */
function TypeEquation({ onDone, size }: { onDone: () => void; size: { w: number; h: number } }) {
  const t = useT();
  const [text, setText] = useState("");
  const [bad, setBad] = useState(false);
  return (
    <form
      className="absolute right-0 top-12 z-50 flex w-72 flex-col gap-2 rounded-xl border border-[var(--sb-line)] bg-[var(--sb-panel)] p-3 shadow-xl"
      onSubmit={(e) => {
        e.preventDefault();
        const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
        if (!lines.length || lines.some((l) => checkEquation(l) !== "ok")) return setBad(true);
        plotEquations(lines, [], viewCentre(size.w, size.h));
        onDone();
      }}
    >
      <label className="text-sm font-bold" htmlFor="sb-type-eq">{t.top.typeEq}</label>
      <textarea
        id="sb-type-eq" autoFocus rows={2} value={text} placeholder={t.chip.placeholder}
        className="rounded-lg border border-[var(--sb-line)] bg-transparent p-2 outline-none focus-visible:ring-2 focus-visible:ring-[#4da3ff]"
        onChange={(e) => { setBad(false); setText(e.target.value); }}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) e.currentTarget.form?.requestSubmit(); }}
      />
      {bad && <p className="text-sm font-semibold text-[#ff6b6b]">{t.chip.invalid}</p>}
      <button type="submit" className="h-11 rounded-full bg-[#4da3ff] font-bold text-[#06101c]">{t.chip.confirm}</button>
    </form>
  );
}
