"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowCounterClockwiseIcon,
  ImageSquareIcon,
  MonitorIcon,
  PaperPlaneRightIcon,
  PiIcon,
  QuotesIcon,
  StopIcon,
  XIcon,
} from "@phosphor-icons/react";
import type { Dictionary } from "@/i18n/dictionaries/uz";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { canCaptureScreen, captureScreen, fileToJpeg, readScreen, readSelection } from "./read-screen";
import { RichText } from "./rich-text";

/*
 * The "Pi" AI helper bubble in the bottom-right corner of every page. It opens a small chat
 * with a maths tutor that sees the screen: each question carries the visible page text
 * (formulas as TeX), any text the student highlighted, and optionally a screenshot or photo.
 * Mounted once in the root layout, so the chat survives moving between pages.
 */

type Strings = Dictionary["assistant"];
type ErrorCode = keyof Strings["errors"];
type Message = { id: number; role: "user" | "assistant"; text: string; image?: string; error?: ErrorCode };

let nextId = 0;
const noSubscribe = () => () => {};
const ERRORS = new Set<string>(["no_key", "rate_limited", "refusal", "cut", "screenshot", "generic"]);
const toError = (code: string | undefined): ErrorCode => (code && ERRORS.has(code) ? (code as ErrorCode) : "generic");

export function AssistantBubble({ t, locale }: { t: Strings; locale: Locale }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [quote, setQuote] = useState("");
  const [busy, setBusy] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [notice, setNotice] = useState<ErrorCode | null>(null);
  // Screen sharing exists on desktop browsers only; false while rendering on the server.
  const canShoot = useSyncExternalStore(noSubscribe, canCaptureScreen, () => false);

  const abort = useRef<AbortController | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);

  // Keep the newest message in view.
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const onKey = (e: globalThis.KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Grow the textarea with its text, up to a few lines.
  useEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [draft]);

  function toggle() {
    if (!open) {
      const picked = readSelection();
      if (picked) setQuote(picked);
    }
    setOpen((o) => !o);
  }

  const patch = (id: number, change: Partial<Message>) =>
    setMessages((list) => list.map((m) => (m.id === id ? { ...m, ...change } : m)));

  async function send(text: string) {
    const question = text.trim();
    if (busy || (!question && !image)) return;

    const page = { ...readScreen(), selection: quote };
    const user: Message = { id: ++nextId, role: "user", text: question, image: image ?? undefined };
    const reply: Message = { id: ++nextId, role: "assistant", text: "" };
    const history = [...messages.filter((m) => m.text || m.image), user];

    setMessages([...messages, user, reply]);
    setDraft("");
    setImage(null);
    setQuote("");
    setNotice(null);
    setBusy(true);

    const controller = new AbortController();
    abort.current = controller;
    let received = "";
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          locale,
          page,
          messages: history.map((m) => ({ role: m.role, text: m.text, image: m.image?.split(",")[1] })),
        }),
      });
      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        patch(reply.id, { error: toError(data.error) });
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        received += decoder.decode(value, { stream: true });
        const cut = received.indexOf("\u0000");
        patch(reply.id, { text: cut < 0 ? received : received.slice(0, cut) });
      }
      const cut = received.indexOf("\u0000");
      if (cut >= 0) patch(reply.id, { text: received.slice(0, cut).trim(), error: toError(received.slice(cut + 1).trim()) });
    } catch (error) {
      // Stopped by the student: keep what arrived.
      if (!(error instanceof DOMException && error.name === "AbortError")) patch(reply.id, { error: "generic" });
    } finally {
      abort.current = null;
      setBusy(false);
    }
  }

  async function screenshot() {
    try {
      const shot = await captureScreen(
        () => setHidden(true),
        () => setHidden(false),
      );
      setImage(shot);
      input.current?.focus();
    } catch (error) {
      // The student closing the share dialog is not an error worth showing.
      if (!(error instanceof DOMException && error.name === "NotAllowedError")) setNotice("screenshot");
    }
  }

  async function attach(blob: Blob | null | undefined) {
    if (!blob || !blob.type.startsWith("image/")) return;
    try {
      setImage(await fileToJpeg(blob));
    } catch {
      setNotice("generic");
    }
  }

  function reset() {
    abort.current?.abort();
    setMessages([]);
    setNotice(null);
    setImage(null);
    setQuote("");
    input.current?.focus();
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(draft);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send(draft);
    }
  };

  const suggestions = [t.suggestions.explain, t.suggestions.hint, t.suggestions.steps];

  return (
    <div data-assistant className={cn("print:hidden", hidden && "invisible")}>
      <AnimatePresence>
        {open && (
          <motion.section
            key="panel"
            role="dialog"
            aria-label={t.title}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98, transition: { duration: 0.15 } }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            style={{ transformOrigin: "bottom right" }}
            className="fixed right-3 bottom-[5.25rem] z-40 flex h-[min(38rem,calc(100dvh-6.5rem))] w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-pop sm:right-5 sm:w-[25rem]"
          >
            {/* Header */}
            <header className="flex items-center gap-3 border-b border-line px-4 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
                <PiIcon weight="bold" className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-[0.95rem] leading-tight font-semibold text-ink">{t.title}</h2>
                <p className="truncate text-xs text-ink-3">{t.subtitle}</p>
              </div>
              {messages.length > 0 && (
                <button type="button" onClick={reset} title={t.reset} aria-label={t.reset} className="grid size-8 place-items-center rounded-full text-ink-3 transition hover:bg-sunken hover:text-ink">
                  <ArrowCounterClockwiseIcon className="size-[1.1rem]" />
                </button>
              )}
              <button type="button" onClick={() => setOpen(false)} title={t.close} aria-label={t.close} className="grid size-8 place-items-center rounded-full text-ink-3 transition hover:bg-sunken hover:text-ink">
                <XIcon className="size-[1.1rem]" />
              </button>
            </header>

            {/* Conversation */}
            <div ref={scroller} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4 text-[0.92rem] leading-relaxed text-ink-2">
              <div className="max-w-[90%] rounded-2xl rounded-tl-md bg-sunken px-3.5 py-2.5">{t.greeting}</div>

              {messages.length === 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => send(s)}
                      className="rounded-full border border-brand/25 bg-brand-tint px-3 py-1.5 text-left text-[0.82rem] font-medium text-brand-ink transition hover:border-brand/50 hover:bg-brand-soft"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {messages.map((m) =>
                m.role === "user" ? (
                  <div key={m.id} className="ml-auto flex max-w-[85%] flex-col items-end gap-1.5">
                    {m.image && (
                      // eslint-disable-next-line @next/next/no-img-element -- a local data URL
                      <img src={m.image} alt={t.imageAttached} className="max-h-40 rounded-xl border border-line object-contain" />
                    )}
                    {m.text && <div className="rounded-2xl rounded-tr-md bg-brand px-3.5 py-2 whitespace-pre-wrap text-on-brand">{m.text}</div>}
                  </div>
                ) : (
                  <div key={m.id} className="max-w-[92%]">
                    {m.text ? (
                      <div className="rounded-2xl rounded-tl-md bg-sunken px-3.5 py-2.5">
                        <RichText text={m.text} />
                      </div>
                    ) : (
                      !m.error && (
                        <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-md bg-sunken px-3.5 py-2.5 text-ink-3" role="status">
                          <span className="flex gap-1" aria-hidden>
                            {[0, 1, 2].map((i) => (
                              <span key={i} className="size-1.5 animate-bounce rounded-full bg-brand/60" style={{ animationDelay: `${i * 150}ms` }} />
                            ))}
                          </span>
                          <span className="text-xs">{t.thinking}</span>
                        </div>
                      )
                    )}
                    {m.error && <p className="mt-1.5 rounded-xl bg-warm-soft px-3 py-2 text-xs text-warm-ink">{t.errors[m.error]}</p>}
                  </div>
                ),
              )}
            </div>

            {/* Composer */}
            <form onSubmit={onSubmit} className="border-t border-line px-3 pt-2.5 pb-2">
              {notice && <p className="mb-2 rounded-xl bg-warm-soft px-3 py-2 text-xs text-warm-ink">{t.errors[notice]}</p>}
              {(image || quote) && (
                <div className="mb-2 flex flex-wrap items-start gap-2">
                  {image && (
                    <div className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element -- a local data URL */}
                      <img src={image} alt={t.imageAttached} className="h-16 rounded-lg border border-line object-cover" />
                      <button type="button" onClick={() => setImage(null)} aria-label={t.removeImage} className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-ink text-paper">
                        <XIcon weight="bold" className="size-3" />
                      </button>
                    </div>
                  )}
                  {quote && (
                    <div className="flex max-w-full min-w-0 flex-1 items-start gap-1.5 rounded-lg bg-brand-tint px-2.5 py-1.5 text-xs text-brand-ink">
                      <QuotesIcon weight="fill" className="mt-0.5 size-3.5 shrink-0 text-brand" />
                      <span className="line-clamp-2 flex-1">{quote}</span>
                      <button type="button" onClick={() => setQuote("")} aria-label={t.removeQuote} className="shrink-0 text-brand-ink/70 hover:text-brand-ink">
                        <XIcon weight="bold" className="size-3" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-end gap-1.5 rounded-2xl border border-line-strong bg-paper px-2 py-1.5 focus-within:border-brand">
                <textarea
                  ref={input}
                  rows={1}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={onKeyDown}
                  onPaste={(e) => {
                    const picture = Array.from(e.clipboardData.items).find((item) => item.type.startsWith("image/"));
                    if (picture) {
                      e.preventDefault();
                      attach(picture.getAsFile());
                    }
                  }}
                  placeholder={t.placeholder}
                  aria-label={t.placeholder}
                  className="max-h-32 min-h-[2.25rem] flex-1 resize-none bg-transparent px-1.5 py-1.5 text-[0.92rem] text-ink outline-none placeholder:text-ink-4"
                />
                <input ref={file} type="file" accept="image/*" hidden onChange={(e) => (attach(e.target.files?.[0]), (e.target.value = ""))} />
                <button type="button" onClick={() => file.current?.click()} title={t.upload} aria-label={t.upload} className="grid size-9 shrink-0 place-items-center rounded-full text-ink-3 transition hover:bg-sunken hover:text-ink">
                  <ImageSquareIcon className="size-5" />
                </button>
                {canShoot && (
                  <button type="button" onClick={screenshot} disabled={busy} title={t.screenshot} aria-label={t.screenshot} className="grid size-9 shrink-0 place-items-center rounded-full text-ink-3 transition hover:bg-sunken hover:text-ink disabled:opacity-40">
                    <MonitorIcon className="size-5" />
                  </button>
                )}
                {busy ? (
                  <button type="button" onClick={() => abort.current?.abort()} title={t.stop} aria-label={t.stop} className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-paper transition hover:opacity-85">
                    <StopIcon weight="fill" className="size-4" />
                  </button>
                ) : (
                  <button type="submit" disabled={!draft.trim() && !image} title={t.send} aria-label={t.send} className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-on-brand transition hover:bg-brand-hover disabled:opacity-40">
                    <PaperPlaneRightIcon weight="fill" className="size-4" />
                  </button>
                )}
              </div>
              <p className="mt-1.5 text-center text-[0.68rem] text-ink-4">{t.note}</p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* The bubble */}
      <motion.button
        type="button"
        onPointerDown={() => !open && setQuote(readSelection() || quote)}
        onClick={toggle}
        aria-expanded={open}
        aria-label={open ? t.close : t.open}
        title={open ? t.close : t.open}
        whileHover={reduce ? undefined : { scale: 1.06 }}
        whileTap={reduce ? undefined : { scale: 0.94 }}
        className="group fixed right-3 bottom-3 z-40 grid size-14 place-items-center rounded-full bg-brand text-on-brand shadow-pop ring-4 ring-brand/15 transition-colors hover:bg-brand-hover sm:right-5 sm:bottom-5"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={open ? "x" : "spark"}
            initial={reduce ? { opacity: 0 } : { opacity: 0, rotate: -45, scale: 0.6 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, rotate: 45, scale: 0.6 }}
            transition={{ duration: 0.16 }}
            className="grid place-items-center"
          >
            {open ? <XIcon weight="bold" className="size-6" /> : <PiIcon weight="bold" className="size-7" />}
          </motion.span>
        </AnimatePresence>
        {!open && (
          <span className="pointer-events-none absolute right-full mr-3 hidden rounded-full bg-ink px-3 py-1.5 text-xs font-medium whitespace-nowrap text-paper opacity-0 shadow-pop transition-opacity group-hover:opacity-100 sm:block">
            {t.title}
          </span>
        )}
      </motion.button>
    </div>
  );
}
