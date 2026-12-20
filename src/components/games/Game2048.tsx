"use client";
import { useCallback, useEffect, useState } from "react";
import { Btn, Panel, Stat } from "./ui";
type B = number[][];
const empty = (): B => Array.from({ length: 4 }, () => Array(4).fill(0));
const spawn = (b: B): B => {
  const c: [number, number][] = [];
  b.forEach((r, y) => r.forEach((v, x) => !v && c.push([y, x])));
  if (!c.length) return b;
  const [y, x] = c[Math.floor(Math.random() * c.length)];
  const n = b.map((r) => [...r]); n[y][x] = Math.random() < 0.9 ? 2 : 4; return n;
};
const slideRow = (r: number[]) => {
  const t = r.filter(Boolean); let gain = 0; const o: number[] = [];
  for (let i = 0; i < t.length; i++) { if (t[i] === t[i + 1]) { o.push(t[i] * 2); gain += t[i] * 2; i++; } else o.push(t[i]); }
  while (o.length < 4) o.push(0); return { row: o, gain };
};
const tr = (b: B): B => b[0].map((_, x) => b.map((r) => r[x]));
const rev = (b: B): B => b.map((r) => [...r].reverse());
const move = (b: B, dir: number) => {
  // dir 0 = left, 1 = up, 2 = right, 3 = down
  let g = b;
  if (dir === 1) g = tr(g); else if (dir === 2) g = rev(g); else if (dir === 3) g = rev(tr(g));
  let gain = 0; g = g.map((r) => { const s = slideRow(r); gain += s.gain; return s.row; });
  if (dir === 1) g = tr(g); else if (dir === 2) g = rev(g); else if (dir === 3) g = tr(rev(g));
  return { b: g, gain };
};
// dir 0 = left, 1 = up, 2 = right, 3 = down (via rotation count)
const canMove = (b: B) => [0, 1, 2, 3].some((d) => JSON.stringify(move(b, d).b) !== JSON.stringify(b));
const COL: Record<number, string> = { 2: "#3a2a18", 4: "#4a3320", 8: "#a8571c", 16: "#c4621d", 32: "#d2691e", 64: "#e07a2e", 128: "#c9a36a", 256: "#d6b278", 512: "#e6cfa3", 1024: "#3b6fd8", 2048: "#6b93e8" };
export default function Game2048() {
  const [b, setB] = useState<B>(empty());
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const start = useCallback(() => { setB(spawn(spawn(empty()))); setScore(0); }, []);
  useEffect(start, [start]);
  const go = useCallback((d: number) => {
    setB((cur) => { const r = move(cur, d); if (JSON.stringify(r.b) === JSON.stringify(cur)) return cur; setScore((s) => { const n = s + r.gain; setBest((x) => Math.max(x, n)); return n; }); return spawn(r.b); });
  }, []);
  useEffect(() => {
    const h = (e: KeyboardEvent) => { const m: Record<string, number> = { ArrowLeft: 0, ArrowUp: 1, ArrowRight: 2, ArrowDown: 3 }; if (e.key in m) { e.preventDefault(); go(m[e.key]); } };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [go]);
  const [t, setT] = useState<[number, number] | null>(null);
  const over = !canMove(b);
  return (
    <Panel>
      <div className="flex gap-3"><Stat k="Score" v={score} /><Stat k="Best" v={best} /><Btn onClick={start}>New game</Btn></div>
      <div className="grid touch-none grid-cols-4 gap-2 rounded-2xl bg-ridge p-2" onTouchStart={(e) => setT([e.touches[0].clientX, e.touches[0].clientY])}
        onTouchEnd={(e) => { if (!t) return; const dx = e.changedTouches[0].clientX - t[0], dy = e.changedTouches[0].clientY - t[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 0) : dy > 0 ? 3 : 1); }}>
        {b.flat().map((v, i) => (
          <div key={i} style={{ background: v ? COL[v] ?? "#6b93e8" : "#1c1209" }} className={`flex h-16 w-16 items-center justify-center rounded-lg font-mono font-bold sm:h-20 sm:w-20 ${v > 4 ? "text-night" : "text-bone"} ${v >= 1024 ? "text-lg" : "text-xl"}`}>{v || ""}</div>
        ))}
      </div>
      <p className="text-xs text-ash">Arrow keys or swipe. Keep your biggest tile in a corner.</p>
      {over && <p className="font-display text-2xl text-flame">No moves left. Score {score}.</p>}
    </Panel>
  );
}
