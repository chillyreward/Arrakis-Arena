"use client";
import { useState } from "react";
import { Btn, Panel, Stat } from "./ui";
type Cell = { m: boolean; r: boolean; f: boolean; n: number };
const LV = { Easy: [9, 9, 10], Medium: [12, 12, 24], Hard: [16, 16, 40] } as const;
const nb = (y: number, x: number, h: number, w: number) => { const o: [number, number][] = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const a = y + dy, b = x + dx; if ((dy || dx) && a >= 0 && b >= 0 && a < h && b < w) o.push([a, b]); } return o; };
function make(h: number, w: number, mines: number, sy: number, sx: number): Cell[][] {
  const g: Cell[][] = Array.from({ length: h }, () => Array.from({ length: w }, () => ({ m: false, r: false, f: false, n: 0 })));
  const safe = new Set([`${sy},${sx}`, ...nb(sy, sx, h, w).map(([a, b]) => `${a},${b}`)]);
  let p = 0; while (p < mines) { const y = Math.floor(Math.random() * h), x = Math.floor(Math.random() * w); if (!g[y][x].m && !safe.has(`${y},${x}`)) { g[y][x].m = true; p++; } }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) g[y][x].n = nb(y, x, h, w).filter(([a, b]) => g[a][b].m).length;
  return g;
}
const NC = ["", "#6b93e8", "#4fb59a", "#f08a3c", "#a06bd1", "#d2691e", "#4fb59a", "#e6cfa3", "#8a7a62"];
export default function Minesweeper() {
  const [lv, setLv] = useState<keyof typeof LV>("Easy");
  const [h, w, mines] = LV[lv];
  const [g, setG] = useState<Cell[][] | null>(null);
  const [state, setState] = useState<"play" | "won" | "lost">("play");
  const [flag, setFlag] = useState(false);
  const reset = (l = lv) => { setLv(l); setG(null); setState("play"); };
  const reveal = (y: number, x: number) => {
    if (state !== "play") return;
    let grid = g ? g.map((r) => r.map((c) => ({ ...c }))) : make(h, w, mines, y, x);
    const c = grid[y][x]; if (c.r || c.f) return;
    if (c.m) { grid.forEach((r) => r.forEach((k) => k.m && (k.r = true))); setG(grid); setState("lost"); return; }
    const q: [number, number][] = [[y, x]];
    while (q.length) { const [a, b] = q.pop()!; const k = grid[a][b]; if (k.r || k.f) continue; k.r = true; if (k.n === 0) nb(a, b, h, w).forEach((p) => q.push(p)); }
    setG(grid);
    if (grid.flat().every((k) => k.m || k.r)) setState("won");
  };
  const toggle = (y: number, x: number) => { if (!g || state !== "play" || g[y][x].r) return; const n = g.map((r) => r.map((c) => ({ ...c }))); n[y][x].f = !n[y][x].f; setG(n); };
  const grid = g ?? Array.from({ length: h }, () => Array.from({ length: w }, () => ({ m: false, r: false, f: false, n: 0 })));
  const flags = grid.flat().filter((c) => c.f).length;
  return (
    <Panel>
      <div className="flex flex-wrap items-center justify-center gap-2">{(Object.keys(LV) as (keyof typeof LV)[]).map((k) => <Btn key={k} active={k === lv} onClick={() => reset(k)}>{k}</Btn>)}<Btn active={flag} onClick={() => setFlag(!flag)}>Flag mode</Btn></div>
      <div className="flex gap-3"><Stat k="Mines left" v={mines - flags} /><Stat k="State" v={state === "play" ? "Reading" : state === "won" ? "Cleared" : "Worm!"} /></div>
      <div className="max-w-full overflow-x-auto"><div className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${w}, minmax(0, 1fr))` }}>
        {grid.map((r, y) => r.map((c, x) => (
          <button key={`${y}-${x}`} aria-label={`cell ${y + 1},${x + 1}`} onClick={() => (flag ? toggle(y, x) : reveal(y, x))} onContextMenu={(e) => { e.preventDefault(); toggle(y, x); }}
            className={`flex h-7 w-7 items-center justify-center rounded text-sm font-bold sm:h-8 sm:w-8 ${c.r ? (c.m ? "bg-spice text-night" : "bg-ridge") : "bg-dune/80 hover:bg-sand"}`} style={{ color: c.r && !c.m ? NC[c.n] : undefined }}>
            {c.r ? (c.m ? "✹" : c.n || "") : c.f ? "⚑" : ""}
          </button>
        )))}
      </div></div>
      {state === "won" && <p className="font-display text-2xl text-flame">Crossed the sand without a sound.</p>}
      {state === "lost" && <p className="font-display text-2xl text-flame">The worm found you. Reset and read again.</p>}
    </Panel>
  );
}
