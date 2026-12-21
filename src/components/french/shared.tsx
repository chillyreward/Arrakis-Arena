"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { load, save, importJson, type Progress } from "@/lib/french/srs";

export function useProgress() {
  const [p, setP] = useState<Progress | null>(null);
  const ref = useRef<Progress | null>(null);
  useEffect(() => { const l = load(); ref.current = l; setP(l); }, []);
  const update = useCallback((fn: (p: Progress) => Progress) => {
    if (!ref.current) return;
    const next = fn(ref.current); ref.current = next; setP(next); save(next);
  }, []);
  const replace = useCallback((text: string) => { const n = importJson(text); if (n) { ref.current = n; setP(n); save(n); } return !!n; }, []);
  return { p, update, replace };
}

export const Big = ({ children, onClick, tone = "plain", disabled }: { children: React.ReactNode; onClick: () => void; tone?: "plain" | "good" | "bad" | "main"; disabled?: boolean }) => {
  const t = tone === "good" ? "border-emerald-400 bg-emerald-400/15 text-emerald-100" : tone === "bad" ? "border-red-400 bg-red-400/15 text-red-100" : tone === "main" ? "border-flame bg-flame text-night hover:bg-sand" : "border-ridge bg-dusk text-sand hover:border-flame";
  return <button type="button" disabled={disabled} onClick={onClick} className={`min-h-[52px] rounded-2xl border px-5 py-3 text-lg transition disabled:opacity-60 ${t}`}>{children}</button>;
};

export const Bar = ({ value, max, label }: { value: number; max: number; label: string }) => (
  <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className="h-2 w-full overflow-hidden rounded-full bg-ridge">
    <div className="h-full rounded-full bg-flame transition-all" style={{ width: `${Math.min(100, (value / Math.max(1, max)) * 100)}%` }} />
  </div>
);

export const Result = ({ title, lines, onAgain, onBack }: { title: string; lines: string[]; onAgain: () => void; onBack: () => void }) => (
  <div className="rounded-3xl border border-ridge bg-gradient-to-b from-dusk to-night p-8 text-center">
    <h3 className="font-display text-4xl text-bone">{title}</h3>
    <ul className="mt-4 space-y-1 text-dune">{lines.map((l) => <li key={l}>{l}</li>)}</ul>
    <div className="mt-6 flex flex-wrap justify-center gap-3"><Big tone="main" onClick={onAgain}>Go again</Big><Big onClick={onBack}>Back to training</Big></div>
  </div>
);
