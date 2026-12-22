"use client";
import { useEffect, useState } from "react";
import { Btn, Panel, Stat } from "./ui";
import LevelPicker, { useTier } from "./LevelPicker";
import type { TierId } from "@/lib/levels/tiers";

type Cell = { m: boolean; r: boolean; f: boolean; n: number };
// rows, cols, mines. Big boards are tall rather than wide, so they fit a phone better.
const CFG: Record<TierId, [number, number, number]> = { pyon: [9, 9, 10], fremen: [12, 12, 24], fedaykin: [16, 16, 40], sardaukar: [30, 16, 99], kwisatz: [30, 20, 145] };
const nb = (y: number, x: number, h: number, w: number) => { const o: [number, number][] = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const a = y + dy, b = x + dx; if ((dy || dx) && a >= 0 && b >= 0 && a < h && b < w) o.push([a, b]); } return o; };
function make(h: number, w: number, mines: number, sy: number, sx: number): Cell[][] {
  const g: Cell[][] = Array.from({ length: h }, () => Array.from({ length: w }, () => ({ m: false, r: false, f: false, n: 0 })));
  const safe = new Set([`${sy},${sx}`, ...nb(sy, sx, h, w).map(([a, b]) => `${a},${b}`)]);
  let p = 0; while (p < mines) { const y = Math.floor(Math.random() * h), x = Math.floor(Math.random() * w); if (!g[y][x].m && !safe.has(`${y},${x}`)) { g[y][x].m = true; p++; } }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) g[y][x].n = nb(y, x, h, w).filter(([a, b]) => g[a][b].m).length;
  return g;
}
const NC = ["", "#6b93e8", "#4fb59a", "#f08a3c", "#c79bf0", "#f0a36b", "#4fb59a", "#e6cfa3", "#bfb19a"];
export default function Minesweeper() {
  const [tier, setTier] = useTier("minesweeper");
  const [h, w, mines] = CFG[tier];
  const [g, setG] = useState<Cell[][] | null>(null);
  const [state, setState] = useState<"play" | "won" | "lost">("play");
  const [flag, setFlag] = useState(false);
  const reset = () => { setG(null); setState("play"); };
  useEffect(reset, [tier]);
  /** Reveal one or more cells with flood fill. Returns the new grid and whether a mine was hit. */
  const open = (grid: Cell[][], starts: [number, number][]) => {
    let boom = false;
    const q = [...starts];
    while (q.length) { const [a, b] = q.pop()!; const k = grid[a][b]; if (k.r || k.f) continue; k.r = true; if (k.m) { boom = true; continue; } if (k.n === 0) nb(a, b, h, w).forEach((p) => q.push(p)); }
    return boom;
  };
  const finish = (grid: Cell[][], boom: boolean) => {
    if (boom) { grid.forEach((r) => r.forEach((k) => { if (k.m) k.r = true; })); setG(grid); setState("lost"); return; }
    setG(grid);
    if (grid.flat().every((k) => k.m || k.r)) setState("won");
  };
  const reveal = (y: number, x: number) => {
    if (state !== "play") return;
    const grid = g ? g.map((r) => r.map((c) => ({ ...c }))) : make(h, w, mines, y, x);
    const c = grid[y][x];
    if (c.f) return;
    // Chord: tapping an open number whose flags are all placed opens the rest of its neighbours.
    if (c.r) {
      if (!c.n) return;
      const around = nb(y, x, h, w);
      if (around.filter(([a, b]) => grid[a][b].f).length !== c.n) return;
      finish(grid, open(grid, around.filter(([a, b]) => !grid[a][b].r && !grid[a][b].f)));
      return;
    }
    finish(grid, open(grid, [[y, x]]));
  };
  const toggle = (y: number, x: number) => { if (!g || state !== "play" || g[y][x].r) return; const n = g.map((r) => r.map((c) => ({ ...c }))); n[y][x].f = !n[y][x].f; setG(n); };
  const grid = g ?? Array.from({ length: h }, () => Array.from({ length: w }, () => ({ m: false, r: false, f: false, n: 0 })));
  const flags = grid.flat().filter((c) => c.f).length;
  return (
    <Panel>
      <LevelPicker game="minesweeper" value={tier} onChange={setTier} />
      <div className="flex flex-wrap items-center justify-center gap-2"><Btn active={flag} onClick={() => setFlag(!flag)}>Flag mode</Btn><Btn onClick={reset}>New field</Btn></div>
      <div className="flex gap-3"><Stat k="Mines left" v={mines - flags} /><Stat k="State" v={state === "play" ? "Reading" : state === "won" ? "Cleared" : "Worm!"} /></div>
      <div className="w-full overflow-x-auto"><div className="mx-auto grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${w}, minmax(0, 1fr))`, width: "100%", maxWidth: w * 36, minWidth: w * 22 }}>
        {grid.map((r, y) => r.map((c, x) => (
          <button key={`${y}-${x}`} aria-label={`row ${y + 1} column ${x + 1}${c.r ? (c.m ? " mine" : ` ${c.n}`) : c.f ? " flagged" : ""}`} onClick={() => (flag && !c.r ? toggle(y, x) : reveal(y, x))} onContextMenu={(e) => { e.preventDefault(); toggle(y, x); }}
            className={`flex aspect-square min-w-0 items-center justify-center rounded-[3px] font-bold ${w > 16 ? "text-[11px]" : "text-[clamp(11px,3.4vw,16px)]"} ${c.r ? (c.m ? "bg-spice text-night" : "bg-ridge") : "bg-dune/80 hover:bg-sand"}`} style={{ color: c.r && !c.m ? NC[c.n] : undefined }}>
            {c.r ? (c.m ? "✹" : c.n || "") : c.f ? "⚑" : ""}
          </button>
        )))}
      </div></div>
      <p className="text-xs text-ash">Tap to reveal, long-press or right-click to flag. Tap an open number whose flags are all placed to clear its neighbours at once.</p>
      {state === "won" && <p className="font-display text-2xl text-flame">Crossed the sand without a sound.</p>}
      {state === "lost" && <p className="font-display text-2xl text-flame">The worm found you. Reset and read again.</p>}
    </Panel>
  );
}
