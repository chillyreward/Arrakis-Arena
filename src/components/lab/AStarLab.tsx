"use client";
import { useMemo, useState } from "react";
import { C, Button, LabFrame, Slider } from "./kit";
import { astar } from "@/lib/lab/astar";

const ROWS = 12, COLS = 18;
const initial = () => { const g = Array.from({ length: ROWS }, () => Array(COLS).fill(".")); for (let r = 2; r < 10; r++) g[r][7] = "#"; for (let c = 7; c < 13; c++) g[9][c] = "#"; for (let r = 3; r < 9; r++) g[r][12] = "~"; return g; };
type Tool = "#" | "~" | "." | "S" | "G";
export default function AStarLab() {
  const [g, setG] = useState(initial);
  const [s, setS] = useState({ r: 6, c: 2 }), [t, setT] = useState({ r: 6, c: 15 });
  const [tool, setTool] = useState<Tool>("#"), [diag, setDiag] = useState(false), [wt, setWt] = useState(1);
  const rows = useMemo(() => g.map((r) => r.join("")), [g]);
  const res = useMemo(() => astar(rows, s, t, diag, wt), [rows, s, t, diag, wt]);
  const blind = useMemo(() => astar(rows, s, t, diag, 0), [rows, s, t, diag]);
  const path = new Set(res?.path.map((p) => `${p.r},${p.c}`));
  const seen = new Set(res?.expanded.map((p) => `${p.r},${p.c}`));
  const click = (r: number, c: number) => {
    if (tool === "S") { if (g[r][c] !== "#") setS({ r, c }); return; }
    if (tool === "G") { if (g[r][c] !== "#") setT({ r, c }); return; }
    if ((r === s.r && c === s.c) || (r === t.r && c === t.c)) return;
    setG(g.map((row, i) => (i === r ? row.map((v, j) => (j === c ? tool : v)) : row)));
  };
  return (
    <LabFrame title="Planning a route across the sand" readout={!res ? "No route exists: the walls close every way." : <>Route cost <span className="font-mono text-bone">{res.cost}</span> · cells examined <span className="font-mono text-bone">{res.expanded.length}</span>{blind && wt !== 0 ? <> (a search with no sense of direction examines <span className="font-mono text-bone">{blind.expanded.length}</span>)</> : null}.{wt > 1 ? " Weighted above 1: faster, but the route may no longer be the cheapest." : ""}</>}
      note="Cost 1 per step, rough ground costs 3. A* expands the cell with the lowest (cost so far + estimate to the goal). The estimate never overshoots, so the first time it reaches the goal the route is the cheapest. Pick a brush, then click or tap cells.">
      <div className="overflow-x-auto"><div className="mx-auto grid w-fit gap-px rounded-lg bg-ridge p-px" style={{ gridTemplateColumns: `repeat(${COLS}, minmax(1.5rem, 2.2rem))` }} role="grid" aria-label="Map. Tap a cell to apply the selected brush">
        {g.map((row, r) => row.map((v, c) => {
          const isS = r === s.r && c === s.c, isT = r === t.r && c === t.c, k = `${r},${c}`;
          const bg = v === "#" ? "#0b0503" : v === "~" ? "#6b4a1c" : path.has(k) ? C.flame : seen.has(k) ? "#4a2a14" : C.dusk;
          return <button key={k} role="gridcell" aria-label={`row ${r + 1} column ${c + 1}${isS ? " start" : isT ? " goal" : v === "#" ? " wall" : v === "~" ? " rough" : ""}`} onClick={() => click(r, c)} className="aspect-square min-h-6 text-xs font-bold" style={{ background: bg, color: isS || isT ? C.bone : C.night }}>{isS ? "S" : isT ? "G" : ""}</button>;
        }))}
      </div></div>
      <div className="flex flex-wrap gap-2">{([["#", "Wall"], ["~", "Rough"], [".", "Erase"], ["S", "Start"], ["G", "Goal"]] as [Tool, string][]).map(([k, n]) => <Button key={k} on={tool === k} onClick={() => setTool(k)}>{n}</Button>)}<Button on={diag} onClick={() => setDiag(!diag)}>Diagonals {diag ? "on" : "off"}</Button><Button onClick={() => setG(initial())}>Reset map</Button></div>
      <Slider label="Heuristic weight (0 = blind, 1 = A*, higher = greedy)" value={wt} min={0} max={4} step={0.5} onChange={setWt} />
    </LabFrame>
  );
}
