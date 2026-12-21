"use client";
import { useEffect, useRef, useState } from "react";
import { GENDER_WORDS } from "@/lib/french/data";
import { pick, touch, unlocked, type Progress } from "@/lib/french/srs";
import { Big, Result } from "./shared";

/** Le or la, sixty seconds. Gender is learned by speed, not by rules. */
export default function Gender({ p, update, onBack }: { p: Progress; update: (f: (p: Progress) => Progress) => void; onBack: () => void }) {
  const lv = unlocked(p.xp);
  const pool = GENDER_WORDS.filter((w) => lv.includes(w.level));
  const [t, setT] = useState(60);
  const [w, setW] = useState(() => pick(pool));
  const [score, setScore] = useState(0);
  const [miss, setMiss] = useState<string[]>([]);
  const [combo, setCombo] = useState(0);
  const [flash, setFlash] = useState<"ok" | "bad" | null>(null);
  const scoreRef = useRef(0);

  useEffect(() => { if (t <= 0) return; const id = setTimeout(() => setT((x) => x - 1), 1000); return () => clearTimeout(id); }, [t]);
  const over = t <= 0;
  useEffect(() => {
    if (!over) return;
    update((pp) => { const g = pp.gender; return { ...touch({ ...pp }), xp: pp.xp + scoreRef.current * 5, gender: { ok: g.ok + scoreRef.current, bad: g.bad + miss.length, best: Math.max(g.best, scoreRef.current) } }; });
  }, [over]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (g: "m" | "f") => {
    if (over) return;
    if (g === w.g) { scoreRef.current += 1; setScore(scoreRef.current); setCombo((c) => c + 1); setFlash("ok"); }
    else { setMiss((m) => [...m, `${w.g === "m" ? "le" : "la"} ${w.fr}`]); setCombo(0); setFlash("bad"); }
    setW(pick(pool)); setTimeout(() => setFlash(null), 180);
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "ArrowLeft") go("m"); if (e.key === "ArrowRight") go("f"); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });

  if (over) {
    const uniq = Array.from(new Set(miss));
    return <Result title={`${score} in sixty seconds`} lines={[`Best: ${Math.max(p.gender.best, score)}`, ...(uniq.length ? [`Worth another look: ${uniq.slice(0, 6).join(", ")}`] : ["No misses."])]} onAgain={() => { scoreRef.current = 0; setScore(0); setMiss([]); setCombo(0); setT(60); }} onBack={onBack} />;
  }
  return (
    <div className={`rounded-3xl border p-5 text-center transition sm:p-8 ${flash === "ok" ? "border-emerald-400" : flash === "bad" ? "border-red-400" : "border-ridge"} bg-gradient-to-b from-dusk to-night`}>
      <div className="flex justify-between text-sm text-dune"><span>{score} right</span><span>{combo > 2 ? `${combo} in a row` : ""}</span><span>{t}s</span></div>
      <p className="mt-10 font-display text-6xl text-bone sm:text-7xl">{w.fr}</p>
      <p className="mt-2 text-dune">{w.en}</p>
      <div className="mt-10 grid grid-cols-2 gap-3">
        <Big onClick={() => go("m")}>le <span className="text-xs text-ash">←</span></Big>
        <Big onClick={() => go("f")}>la <span className="text-xs text-ash">→</span></Big>
      </div>
    </div>
  );
}
