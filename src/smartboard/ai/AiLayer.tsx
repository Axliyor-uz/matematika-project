"use client";

import "katex/dist/katex.min.css";
import katex from "katex";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChartLineIcon, CubeIcon, FunctionIcon, LightbulbIcon, MagicWandIcon, SparkleIcon, XIcon } from "@phosphor-icons/react";
import { cleanUpShapes, explainLocally, makeSolidFromSketch, placeSolid, plotEquations, targetGraphs, targetStrokes, viewCentre } from "../board/actions";
import { useBoard } from "../board/store";
import type { Stroke } from "../board/types";
import { SOLID_IDS, type SolidId } from "../geometry/polyhedron";
import { useLocale, useT } from "../i18n/context";
import { recognizeLines, type LineResult } from "../recognition";
import { checkEquation } from "../widgets/factory";

type Line = { strokes: Stroke[]; text: string; confidence: number; error: string | null; editing: boolean };
type Flow =
  | { kind: "recognize"; strokes: Stroke[]; lines: Line[]; loading: boolean; auto: boolean }
  | { kind: "explain"; text: string; loading: boolean; offline: boolean }
  | { kind: "solids"; strokes: Stroke[]; note: string | null }
  | { kind: "message"; text: string }
  | null;

const LOW_CONFIDENCE = 0.6;

function Latex({ source }: { source: string }) {
  const html = useMemo(() => katex.renderToString(source, { throwOnError: false, strict: false, displayMode: false }), [source]);
  return <span className="text-xl" dangerouslySetInnerHTML={{ __html: html }} />;
}

/** The floating AI button with its radial menu, plus the panels it opens (confirmation chip, explanation, shape picker). */
export function AiLayer({ size }: { size: { w: number; h: number } }) {
  const t = useT();
  const locale = useLocale();
  const readOnly = useBoard((s) => s.readOnly);
  const [open, setOpen] = useState(false);
  const [hot, setHot] = useState<string | null>(null);
  const [flow, setFlow] = useState<Flow>(null);

  const items = [
    { id: "recognize", label: t.ai.recognize, icon: FunctionIcon },
    { id: "plot", label: t.ai.plot, icon: ChartLineIcon },
    { id: "make3d", label: t.ai.make3d, icon: CubeIcon },
    { id: "cleanup", label: t.ai.cleanup, icon: MagicWandIcon },
    { id: "explain", label: t.ai.explain, icon: LightbulbIcon },
  ] as const;

  const say = (text: string) => setFlow({ kind: "message", text });

  async function startRecognize(auto: boolean) {
    const strokes = targetStrokes();
    if (!strokes.length) return say(t.ai.nothing);
    setFlow({ kind: "recognize", strokes, lines: [], loading: true, auto });
    const results = await recognizeLines(strokes, locale);
    const lines = results.map(toLine);
    // "Plot" skips the chip when every line was read confidently and can be graphed.
    if (auto && lines.every((l) => !l.error && l.confidence >= 0.9 && checkEquation(l.text) === "ok")) {
      plotEquations(lines.map((l) => l.text), strokes, viewCentre(size.w, size.h));
      return setFlow(null);
    }
    setFlow({ kind: "recognize", strokes, lines, loading: false, auto });
  }

  function toLine(r: LineResult): Line {
    if (r.result) return { strokes: r.strokes, text: r.result.latex, confidence: r.result.confidence, error: null, editing: false };
    const code = r.error?.code ?? "failed";
    // Nothing was read: open the typing box straight away.
    return { strokes: r.strokes, text: "", confidence: 0, error: code, editing: true };
  }

  function make3d() {
    const strokes = targetStrokes();
    if (makeSolidFromSketch(strokes, viewCentre(size.w, size.h))) return setFlow(null);
    setFlow({ kind: "solids", strokes: [], note: strokes.length ? t.ai.noShape : null });
  }

  function cleanup() {
    const strokes = targetStrokes();
    if (!strokes.length) return say(t.ai.nothing);
    if (cleanUpShapes(strokes) === 0) say(t.ai.noShape);
  }

  async function explain() {
    const graphs = targetGraphs();
    if (!graphs.length) return say(t.explain.noGraph);
    const equations = graphs.flatMap((g) => g.equations.map((e) => e.source));
    setFlow({ kind: "explain", text: "", loading: true, offline: false });
    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ equations, locale, context: explainLocally(graphs, t) }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const { text } = (await res.json()) as { text: string };
      setFlow({ kind: "explain", text, loading: false, offline: false });
    } catch {
      setFlow({ kind: "explain", text: explainLocally(graphs, t), loading: false, offline: true });
    }
  }

  // The seeded demo drives this menu through events, so it uses exactly the user's code path.
  const runRef = useRef<(id: (typeof items)[number]["id"]) => void>(() => {});
  useEffect(() => {
    const onDemo = (e: Event) => {
      const d = (e as CustomEvent<{ open?: boolean; run?: (typeof items)[number]["id"]; confirm?: boolean }>).detail;
      if (d.open !== undefined) setOpen(d.open);
      if (d.run) {
        setHot(items.find((i) => i.id === d.run)?.label ?? null);
        setTimeout(() => runRef.current(d.run!), 500);
      }
    };
    window.addEventListener("sb-ai", onDemo);
    return () => window.removeEventListener("sb-ai", onDemo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const run = (id: (typeof items)[number]["id"]) => {
    setOpen(false);
    if (id === "recognize") void startRecognize(false);
    else if (id === "plot") void startRecognize(true);
    else if (id === "make3d") make3d();
    else if (id === "cleanup") cleanup();
    else void explain();
  };

  useEffect(() => {
    runRef.current = run;
  });

  if (readOnly) return null;

  // Arc of 5 buttons, from straight left to straight up, around the round button.
  const radius = 150;
  return (
    <>
      <div className="absolute bottom-5 right-5 z-30" data-widget-ui>
        <AnimatePresence>
          {open && hot && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute -top-14 right-0 whitespace-nowrap rounded-full bg-[var(--sb-panel)] px-3 py-1.5 text-sm font-bold shadow">
              {hot}
            </motion.div>
          )}
          {open &&
            items.map((it, i) => {
              const a = (Math.PI / 2) * (i / (items.length - 1)); // 0 = left, π/2 = up
              const Icon = it.icon;
              return (
                <motion.button
                  key={it.id} type="button" aria-label={it.label}
                  initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
                  animate={{ opacity: 1, x: -Math.cos(a) * radius, y: -Math.sin(a) * radius, scale: 1 }}
                  exit={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
                  transition={{ type: "spring", stiffness: 380, damping: 26, delay: i * 0.025 }}
                  className="sb-btn sb-ai-item absolute bottom-2 right-2"
                  onMouseEnter={() => setHot(it.label)} onMouseLeave={() => setHot(null)} onFocus={() => setHot(it.label)} onBlur={() => setHot(null)}
                  onClick={() => run(it.id)}
                >
                  <Icon size={24} weight="bold" />
                </motion.button>
              );
            })}
        </AnimatePresence>
        <button
          type="button" aria-label={t.ai.open} aria-expanded={open} title={t.ai.open}
          className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-[#7c5cff] to-[#4da3ff] text-white shadow-xl transition-transform hover:scale-105 active:scale-95"
          onClick={() => setOpen((o) => !o)}
        >
          <motion.span animate={{ rotate: open ? 45 : 0 }}>{open ? <XIcon size={30} weight="bold" /> : <SparkleIcon size={30} weight="fill" />}</motion.span>
        </button>
      </div>

      <AnimatePresence>
        {flow && (
          <motion.div
            data-widget-ui role="dialog" aria-live="polite" aria-label={t.chip.title}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}
            className="absolute bottom-28 left-1/2 z-40 w-[min(560px,calc(100%-1.5rem))] -translate-x-1/2 rounded-2xl border border-[var(--sb-line)] bg-[var(--sb-panel)] p-4 shadow-2xl"
          >
            <FlowView flow={flow} setFlow={setFlow} size={size} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function FlowView({ flow, setFlow, size }: { flow: NonNullable<Flow>; setFlow: (f: Flow) => void; size: { w: number; h: number } }) {
  const t = useT();
  const close = () => setFlow(null);
  const closeBtn = (
    <button type="button" className="sb-btn-sm absolute right-2 top-2" aria-label={t.explain.close} onClick={close}><XIcon size={18} /></button>
  );

  if (flow.kind === "message")
    return (
      <p className="pr-8 text-[15px] font-semibold">
        {flow.text}
        {closeBtn}
      </p>
    );

  if (flow.kind === "explain")
    return (
      <div className="pr-8">
        <h3 className="mb-1 font-extrabold">{t.explain.title}</h3>
        {flow.loading ? <p className="opacity-70">{t.ai.working}</p> : <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{flow.text}</p>}
        {flow.offline && !flow.loading && <p className="mt-2 text-xs opacity-60">{t.explain.offline}</p>}
        {closeBtn}
      </div>
    );

  if (flow.kind === "solids")
    return (
      <div className="pr-8">
        <h3 className="mb-2 font-extrabold">{flow.note ? `${flow.note} ` : ""}{t.explain.solids}</h3>
        <div className="flex flex-wrap gap-2">
          {SOLID_IDS.map((id) => (
            <button
              key={id} type="button" className="sb-chip h-11 rounded-full px-4 font-semibold"
              onClick={() => { placeSolid(id as SolidId, flow.strokes, viewCentre(size.w, size.h)); close(); }}
            >
              {t.solid.names[id]}
            </button>
          ))}
        </div>
        {closeBtn}
      </div>
    );

  return <RecognizeChip flow={flow} setFlow={setFlow} size={size} closeBtn={closeBtn} />;
}

function RecognizeChip({
  flow, setFlow, size, closeBtn,
}: {
  flow: Extract<NonNullable<Flow>, { kind: "recognize" }>; setFlow: (f: Flow) => void; size: { w: number; h: number }; closeBtn: React.ReactNode;
}) {
  const t = useT();
  const [problem, setProblem] = useState<string | null>(null);
  const confirmRef = useRef<() => void>(() => {});
  useEffect(() => {
    confirmRef.current = confirm;
  });
  useEffect(() => {
    const onDemo = (e: Event) => (e as CustomEvent<{ confirm?: boolean }>).detail.confirm && confirmRef.current();
    window.addEventListener("sb-ai", onDemo);
    return () => window.removeEventListener("sb-ai", onDemo);
  }, []);
  const setLine = (i: number, patch: Partial<Line>) => setFlow({ ...flow, lines: flow.lines.map((l, j) => (j === i ? { ...l, ...patch } : l)) });

  if (flow.loading)
    return (
      <p className="pr-8 font-semibold">
        {t.ai.working}
        {closeBtn}
      </p>
    );

  function confirm() {
    const texts = flow.lines.map((l) => l.text.trim()).filter(Boolean);
    const bad = texts.find((x) => checkEquation(x) !== "ok");
    if (!texts.length || bad) return setProblem(t.chip.invalid);
    plotEquations(texts, flow.strokes, viewCentre(size.w, size.h));
    setFlow(null);
  }

  return (
    <div className="pr-8">
      <h3 className="mb-2 font-extrabold">{t.chip.title}</h3>
      <ul className="flex flex-col gap-2">
        {flow.lines.map((l, i) => (
          <li key={i} className="rounded-xl border border-[var(--sb-line)] p-2">
            {l.error && (
              <p className="mb-1 text-sm font-semibold text-[#ffb347]">
                {l.error === "unavailable" ? t.chip.unavailable : l.error === "rate_limited" ? t.chip.rateLimited : t.chip.failed}
              </p>
            )}
            {!l.error && l.confidence < LOW_CONFIDENCE && <p className="mb-1 text-sm font-semibold text-[#ffb347]">{t.chip.lowConfidence}</p>}
            {l.editing ? (
              <input
                autoFocus value={l.text} placeholder={t.chip.placeholder} aria-label={t.chip.edit}
                className="h-11 w-full rounded-lg border border-[var(--sb-line)] bg-transparent px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-[#4da3ff]"
                onChange={(e) => { setProblem(null); setLine(i, { text: e.target.value }); }}
                onKeyDown={(e) => e.key === "Enter" && confirm()}
              />
            ) : (
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1 overflow-x-auto"><Latex source={l.text} /></div>
                <span className="text-xs opacity-70" title={t.chip.confidence}>{Math.round(l.confidence * 100)}%</span>
                <button type="button" className="sb-chip h-9 rounded-full px-3 text-sm font-semibold" onClick={() => setLine(i, { editing: true })}>
                  {l.confidence < LOW_CONFIDENCE ? t.chip.typeInstead : t.chip.edit}
                </button>
              </div>
            )}
            {l.editing && l.text.trim() && <div className="mt-1 opacity-80"><Latex source={l.text} /></div>}
          </li>
        ))}
      </ul>
      {problem && <p className="mt-2 text-sm font-semibold text-[#ff6b6b]">{problem}</p>}
      <div className="mt-3 flex justify-end gap-2">
        <button type="button" className="sb-chip h-11 rounded-full px-4 font-semibold" onClick={() => setFlow(null)}>{t.chip.cancel}</button>
        <button type="button" className="h-11 rounded-full bg-[#4da3ff] px-5 font-bold text-[#06101c]" onClick={confirm}>{t.chip.confirm}</button>
      </div>
      {closeBtn}
    </div>
  );
}

