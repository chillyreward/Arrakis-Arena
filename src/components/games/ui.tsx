"use client";
import type { ReactNode } from "react";
export const Btn = ({ children, onClick, active }: { children: ReactNode; onClick: () => void; active?: boolean }) => (
  <button onClick={onClick} className={`rounded-full border px-4 py-1.5 text-sm transition ${active ? "border-flame bg-flame text-night" : "border-ridge bg-dusk text-sand hover:border-flame"}`}>{children}</button>
);
export const Stat = ({ k, v }: { k: string; v: ReactNode }) => (
  <div className="rounded-xl border border-ridge bg-dusk px-4 py-2 text-center"><div className="font-mono text-[10px] uppercase tracking-widest text-ash">{k}</div><div className="font-mono text-lg text-bone">{v}</div></div>
);
export const Panel = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-col items-center gap-5 rounded-3xl border border-ridge bg-gradient-to-b from-dusk to-night p-5 sm:p-8">{children}</div>
);
