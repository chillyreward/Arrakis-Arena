"use client";
import { useCallback, useEffect, useState } from "react";
import { Btn, Panel, Stat } from "./ui";
import LevelPicker, { useTier } from "./LevelPicker";
import { canMove, empty, maxTile, move, spawn, type B } from "@/lib/games/g2048";
import type { TierId } from "@/lib/levels/tiers";

const CFG: Record<TierId, { n: number; goal: number; undo: boolean; p4: number }> = {
  pyon: { n: 5, goal: 2048, undo: true, p4: 0.1 }, fremen: { n: 4, goal: 2048, undo: true, p4: 0.1 },
  fedaykin: { n: 4, goal: 2048, undo: false, p4: 0.1 }, sardaukar: { n: 4, goal: 4096, undo: false, p4: 0.25 },
  kwisatz: { n: 4, goal: 8192, undo: false, p4: 0.25 },
};
const COL: Record<number, string> = { 2: "#3a2a18", 4: "#4a3320", 8: "#a8571c", 16: "#c4621d", 32: "#d2691e", 64: "#e07a2e", 128: "#c9a36a", 256: "#d6b278", 512: "#e6cfa3", 1024: "#3b6fd8", 2048: "#6b93e8" };
interface G { b: B; score: number; prev: { b: B; score: number } | null }

export default function Game2048() {
  const [tier, setTier] = useTier("2048");
  const cfg = CFG[tier];
  const fresh = useCallback((): G => ({ b: spawn(spawn(empty(cfg.n), Math.random, cfg.p4), Math.random, cfg.p4), score: 0, prev: null }), [cfg.n, cfg.p4]);
  const [g, setG] = useState<G>(() => ({ b: empty(4), score: 0, prev: null }));
  const [best, setBest] = useState(0);
  const [kept, setKept] = useState(false); // chose to keep playing after reaching the goal
  useEffect(() => { setG(fresh()); setKept(false); }, [fresh]);
  // the move is computed outside the state updater, so it is never run twice
  const go = useCallback((d: number) => {
    setG((cur) => {
      const r = move(cur.b, d);
      if (!r.moved) return cur;
      return { b: spawn(r.b, Math.random, cfg.p4), score: cur.score + r.gain, prev: { b: cur.b, score: cur.score } };
    });
  }, [cfg.p4]);
  useEffect(() => { setBest((x) => Math.max(x, g.score)); }, [g.score]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => { const m: Record<string, number> = { ArrowLeft: 0, ArrowUp: 1, ArrowRight: 2, ArrowDown: 3 }; if (e.key in m) { e.preventDefault(); go(m[e.key]); } };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [go]);
  const [t, setT] = useState<[number, number] | null>(null);
  const over = g.b.length === cfg.n && !canMove(g.b);
  const won = maxTile(g.b) >= cfg.goal;
  const size = cfg.n === 5 ? "h-12 w-12 sm:h-16 sm:w-16" : "h-16 w-16 sm:h-20 sm:w-20";
  return (
    <Panel>
      <LevelPicker game="2048" value={tier} onChange={setTier} />
      <div className="flex flex-wrap justify-center gap-3"><Stat k="Score" v={g.score} /><Stat k="Best" v={best} /><Stat k="Goal" v={cfg.goal} />
        <Btn onClick={() => { setG(fresh()); setKept(false); }}>New game</Btn>
        {cfg.undo && <Btn onClick={() => setG((c) => (c.prev ? { b: c.prev.b, score: c.prev.score, prev: null } : c))}>Undo</Btn>}
      </div>
      <div className="grid touch-none gap-2 rounded-2xl bg-ridge p-2" style={{ gridTemplateColumns: `repeat(${cfg.n}, minmax(0, 1fr))` }} onTouchStart={(e) => setT([e.touches[0].clientX, e.touches[0].clientY])}
        onTouchEnd={(e) => { if (!t) return; const dx = e.changedTouches[0].clientX - t[0], dy = e.changedTouches[0].clientY - t[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 0) : dy > 0 ? 3 : 1); }}>
        {g.b.flat().map((v, i) => (
          <div key={i} style={{ background: v ? COL[v] ?? "#6b93e8" : "#1c1209" }} className={`flex items-center justify-center rounded-lg font-mono font-bold ${size} ${v > 4 ? "text-night" : "text-bone"} ${v >= 1024 ? "text-base" : "text-xl"}`}>{v || ""}</div>
        ))}
      </div>
      <p className="text-xs text-ash">Arrow keys or swipe. Keep your biggest tile in a corner.</p>
      {won && !kept && <div className="text-center"><p className="font-display text-2xl text-flame">{cfg.goal} reached. The spice flows.</p><Btn onClick={() => setKept(true)}>Keep going</Btn></div>}
      {over && <p className="font-display text-2xl text-flame">No moves left. Score {g.score}.</p>}
    </Panel>
  );
}
