"use client";

import { CaretRightIcon, ChartLineIcon, CubeIcon, NoteIcon, PushPinIcon, TrashIcon } from "@phosphor-icons/react";
import { useBoard } from "./store";
import { insertPin } from "./pins";
import { useT } from "../i18n/context";

/** Narrow right-hand panel: things pinned from the board, ready to put back. */
export function SidePanel({ width }: { width: number }) {
  const t = useT();
  const open = useBoard((s) => s.panelOpen);
  const pins = useBoard((s) => s.pins);
  const readOnly = useBoard((s) => s.readOnly);
  return (
    <aside
      data-widget-ui aria-label={t.panel.title}
      className={`absolute bottom-0 right-0 top-0 z-20 flex w-64 flex-col border-l border-[var(--sb-line)] bg-[var(--sb-panel)] shadow-xl transition-transform duration-200 ${open ? "translate-x-0" : "translate-x-full"}`}
    >
      <header className="flex items-center gap-2 border-b border-[var(--sb-line)] px-3 py-2">
        <PushPinIcon size={20} />
        <h2 className="flex-1 font-extrabold">{t.panel.title}</h2>
        <button type="button" className="sb-btn-sm" aria-label={t.top.panel} onClick={() => useBoard.getState().setPanelOpen(false)}><CaretRightIcon size={20} /></button>
      </header>
      <div className="flex-1 overflow-y-auto p-2">
        {pins.length === 0 ? (
          <p className="p-3 text-sm opacity-70">{t.panel.empty}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {pins.map((p) => {
              const Icon = p.kind === "graph" ? ChartLineIcon : p.kind === "solid" ? CubeIcon : NoteIcon;
              return (
                <li key={p.id} className="rounded-xl border border-[var(--sb-line)] p-2">
                  <div className="flex items-start gap-2">
                    <Icon size={22} className="mt-0.5 shrink-0" />
                    <p className="min-w-0 flex-1 break-words text-sm font-semibold">{p.label}</p>
                  </div>
                  <div className="mt-2 flex gap-1">
                    {!readOnly && (
                      <button type="button" className="sb-chip h-9 flex-1 rounded-lg px-2 text-sm font-semibold" onClick={() => insertPin(p, Math.max(600, width - 256))}>
                        {t.panel.insert}
                      </button>
                    )}
                    <button type="button" className="sb-btn-sm" aria-label={t.panel.remove} title={t.panel.remove} onClick={() => useBoard.getState().removePin(p.id)}><TrashIcon size={18} /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
