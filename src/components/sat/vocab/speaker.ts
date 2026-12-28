"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

/*
 * English words read aloud with the browser's own voices. The games have a small helper too
 * (games/use-speech), but here the sound is a part of the lesson: it picks the best English
 * voice, shows when it speaks, and stops when the learner leaves.
 */

type State = {
  /** "loading" while the browser is still looking for voices. */
  status: "loading" | "ready" | "none";
  voice: SpeechSynthesisVoice | null;
  speaking: boolean;
};

const LOADING: State = { status: "loading", voice: null, speaking: false };
let state = LOADING;
const listeners = new Set<() => void>();
let watching = false;

function change(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((tell) => tell());
}

/** Natural voices first, then British ones, because the words show British pronunciation. */
function quality({ name, lang }: SpeechSynthesisVoice): number {
  let points = 0;
  if (/natural|neural|premium|enhanced|siri/i.test(name)) points += 8;
  if (/^google/i.test(name)) points += 4;
  if (/^en[-_]GB$/i.test(lang)) points += 3;
  else if (/^en[-_](GB|US)/i.test(lang)) points += 2;
  return points;
}

/** On Linux the speech engine adds about a hundred effects to every accent ("English+Robosoft"): those are left out. */
const bestVoice = () =>
  window.speechSynthesis
    .getVoices()
    .filter(({ name, lang }) => /^en([-_]|$)/i.test(lang) && !name.includes("+") && !/shavian/i.test(name))
    .sort((a, b) => quality(b) - quality(a) || a.name.localeCompare(b.name))[0] ?? null;

function watch() {
  if (watching) return;
  watching = true;
  if (!("speechSynthesis" in window)) return change({ status: "none" });
  const refresh = () => {
    const voice = bestVoice();
    if (voice) change({ status: "ready", voice });
  };
  window.speechSynthesis.addEventListener("voiceschanged", refresh);
  refresh();
  // Browsers do not say "there are no voices", so stop waiting at some point.
  setTimeout(() => state.status === "loading" && change({ status: "none" }), 2500);
}

function subscribe(tell: () => void) {
  listeners.add(tell);
  watch();
  return () => {
    listeners.delete(tell);
  };
}

/** Some browsers drop a text that is spoken right after cancel(). */
const REST_MS = 60;
let timer: ReturnType<typeof setTimeout> | undefined;
/** Chrome can forget an utterance, and its events, when nothing points to it. */
let current: SpeechSynthesisUtterance | null = null;
let cancelledAt = -REST_MS;

function stop() {
  clearTimeout(timer);
  if (!current) return;
  current = null;
  cancelledAt = performance.now();
  window.speechSynthesis.cancel();
  if (state.speaking) change({ speaking: false });
}

/** Chrome stops in the middle of a long text, so a paragraph is read sentence by sentence. */
const LONG_TEXT = 180;
const partsOf = (text: string): string[] => (text.length > LONG_TEXT && text.match(/[^.?!]+(?:[.?!]+[”"’)]*\s*|$)/g)) || [text];

/** Reads a text. It stops the text before it, so two never overlap. */
function speak(text: string) {
  stop();
  say(partsOf(text));
}

function say([text, ...others]: string[]) {
  const { voice } = state;
  if (!voice) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.9;
  utterance.onstart = () => utterance === current && change({ speaking: true });
  const finish = () => {
    if (utterance !== current) return;
    current = null;
    change({ speaking: false });
  };
  utterance.onerror = finish;
  utterance.onend = () => (utterance === current && others.length > 0 ? say(others) : finish());
  current = utterance;
  const rest = cancelledAt + REST_MS - performance.now();
  // At once when it can: an iPhone speaks for the first time only directly after a tap.
  if (rest > 0) timer = setTimeout(() => window.speechSynthesis.speak(utterance), rest);
  else window.speechSynthesis.speak(utterance);
}

export interface Speaker {
  status: State["status"];
  speaking: boolean;
  /** Reads a text. null when this browser has no English voice. */
  play: ((text: string) => void) | null;
  stop: () => void;
}

export function useSpeaker(): Speaker {
  const { status, voice, speaking } = useSyncExternalStore(subscribe, () => state, () => LOADING);
  const play = useCallback((text: string) => speak(text), []);

  // Browsers can go on speaking after the page is closed or another tab is open.
  useEffect(() => {
    const onHide = () => document.hidden && stop();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", stop);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", stop);
      stop();
    };
  }, []);

  return { status, speaking, play: voice ? play : null, stop };
}
