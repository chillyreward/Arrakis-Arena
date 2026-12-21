"use client";
import type { ReactNode } from "react";
export const C = { night: "#140a05", dusk: "#1f1008", ridge: "#3a1d0d", sand: "#f3cf9c", dune: "#e0a468", spice: "#c8541a", flame: "#f0802c", fremen: "#3b6fd8", bone: "#f3e9d2", ash: "#8a7a62", good: "#5BB37A", bad: "#D9534F" };
export function Slider({ label, value, min, max, step, onChange, fmt }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; fmt?: (v: number) => string }) {
  return (
    <label className="block min-w-[10rem] flex-1 text-sm text-dune">
      <span className="flex justify-between"><span>{label}</span><span className="font-mono text-bone">{fmt ? fmt(value) : value}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} className="mt-1 h-11 w-full accent-[#f0802c]" />
    </label>
  );
}
export const Button = ({ children, onClick, on, disabled }: { children: ReactNode; onClick: () => void; on?: boolean; disabled?: boolean }) => (
  <button disabled={disabled} onClick={onClick} className={`min-h-11 rounded-full border px-4 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-flame disabled:opacity-40 ${on ? "border-flame bg-flame text-night" : "border-ridge bg-dusk text-sand hover:border-flame"}`}>{children}</button>
);
export function LabFrame({ title, children, readout, note }: { title: string; children: ReactNode; readout?: ReactNode; note?: string }) {
  return (
    <figure className="my-2 rounded-3xl border border-ridge bg-gradient-to-b from-dusk to-night p-4 sm:p-6">
      <figcaption className="mb-3 flex items-center justify-between gap-3"><span className="font-display text-2xl text-bone">{title}</span><span className="text-xs uppercase tracking-wide text-ash">interactive</span></figcaption>
      <div className="space-y-4">{children}</div>
      {readout && <p aria-live="polite" className="mt-4 rounded-xl border border-ridge bg-night px-4 py-2 text-sm text-sand">{readout}</p>}
      {note && <p className="mt-2 text-xs text-ash">{note}</p>}
    </figure>
  );
}
/** Map data coordinates to SVG pixels. */
export const lin = (d0: number, d1: number, r0: number, r1: number) => (v: number) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
export const poly = (xs: number[], ys: number[]) => xs.map((x, i) => `${i ? "L" : "M"}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(" ");
