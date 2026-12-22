"use client";
import { useEffect, useState, type ReactNode } from "react";
export const Btn = ({ children, onClick, active }: { children: ReactNode; onClick: () => void; active?: boolean }) => (
  <button onClick={onClick} className={`rounded-full border px-4 py-1.5 text-sm transition ${active ? "border-flame bg-flame text-night" : "border-ridge bg-dusk text-sand hover:border-flame"}`}>{children}</button>
);
export const Stat = ({ k, v }: { k: string; v: ReactNode }) => (
  <div className="rounded-xl border border-ridge bg-dusk px-4 py-2 text-center"><div className="text-xs text-ash">{k}</div><div className="font-mono text-lg text-bone">{v}</div></div>
);
export const Panel = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-col items-center gap-5 rounded-3xl border border-ridge bg-gradient-to-b from-dusk to-night px-3 py-5 sm:p-8">{children}</div>
);

/** Width of an element, kept current as the screen resizes (0 until measured). Pass the first value as `ref`. */
export function useWidth<T extends HTMLElement>() {
  const [el, setEl] = useState<T | null>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.floor(e.contentRect.width)));
    ro.observe(el); return () => ro.disconnect();
  }, [el]);
  return [setEl, w] as const;
}
