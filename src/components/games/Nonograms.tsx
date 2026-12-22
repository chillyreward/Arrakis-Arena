"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Btn, Panel, Stat, useWidth } from "./ui";
import LevelPicker, { useTier } from "./LevelPicker";
import { generate, solveLine, type Puzzle } from "@/lib/games/nonogram";
import type { TierId } from "@/lib/levels/tiers";

const CFG: Record<TierId, { n: number; check: boolean; hints: number; lives: number }> = {
  pyon: { n: 5, check: true, hints: 99, lives: 0 }, fremen: { n: 8, check: true, hints: 5, lives: 0 },
  fedaykin: { n: 10, check: true, hints: 2, lives: 0 }, sardaukar: { n: 15, check: false, hints: 0, lives: 0 }, kwisatz: { n: 20, check: false, hints: 0, lives: 3 },
};
type Mark = 0 | 1 | 2; // blank, filled, crossed

export default function Nonograms() {
  const [tier, setTier] = useTier("nonograms");
  const cfg = CFG[tier];
  const [p, setP] = useState<Puzzle | null>(null);
  const [g, setG] = useState<Mark[][]>([]);
  const [mode, setMode] = useState<1 | 2>(1);
  const [hints, setHints] = useState(0);
  const [lives, setLives] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const [t0, setT0] = useState(0); const [now, setNow] = useState(0);
  const paint = useRef<Mark | null>(null);
  const fresh = useCallback(() => { const x = generate(cfg.n, cfg.n, Math.random); setP(x); setG(x.sol.map((r) => r.map(() => 0 as Mark))); setHints(cfg.hints); setLives(cfg.lives); setWrong(null); setT0(Date.now()); }, [cfg.n, cfg.hints, cfg.lives]);
  useEffect(() => { fresh(); }, [fresh]);
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  const [boxRef, boxW] = useWidth<HTMLDivElement>();
  const [hov, setHov] = useState<[number, number] | null>(null);
  if (!p) return <Panel><p className="text-ash">Drawing a puzzle…</p></Panel>;
  const solved = g.length > 0 && p.sol.every((row, r) => row.every((v, c) => (v === 1) === (g[r][c] === 1)));
  const failed = cfg.lives > 0 && lives <= 0;
  const set = (r: number, c: number, v: Mark) => {
    if (solved || failed || g[r][c] === v) return;
    if (cfg.lives && v === 1 && p.sol[r][c] === 0) { setLives((l) => l - 1); setWrong(`${r},${c}`); setG(g.map((row, i) => row.map((x, j) => (i === r && j === c ? 2 : x)))); paint.current = null; return; }
    setG((cur) => cur.map((row, i) => row.map((x, j) => (i === r && j === c ? v : x))));
  };
  const known = (line: Mark[]) => line.map((m) => (m === 1 ? 1 : m === 2 ? 0 : -1)) as (0 | 1 | -1)[];
  const rowDone = (r: number) => g[r] && solveLine(p.rows[r], known(g[r])) !== null && JSON.stringify(p.rows[r]) === JSON.stringify(g[r].reduce<number[]>((a, v, i, arr) => { if (v === 1 && (i === 0 || arr[i - 1] !== 1)) a.push(1); else if (v === 1) a[a.length - 1]++; return a; }, []));
  const colLine = (c: number) => g.map((row) => row[c]);
  const colDone = (c: number) => JSON.stringify(p.cols[c]) === JSON.stringify(colLine(c).reduce<number[]>((a, v, i, arr) => { if (v === 1 && (i === 0 || arr[i - 1] !== 1)) a.push(1); else if (v === 1) a[a.length - 1]++; return a; }, []));
  const errors = cfg.check ? g.flatMap((row, r) => row.map((v, c) => (v === 1 && p.sol[r][c] === 0) || (v === 2 && p.sol[r][c] === 1) ? 1 : 0)).reduce<number>((a, b) => a + b, 0) : 0;
  const hint = () => {
    if (!hints) return;
    // reveal one cell that line logic can prove from the current marks (falls back to any wrong or unknown cell)
    for (let r = 0; r < p.h; r++) { const s = solveLine(p.rows[r], known(g[r])); if (s) for (let c = 0; c < p.w; c++) if (s[c] !== -1 && g[r][c] === 0) { set(r, c, s[c] === 1 ? 1 : 2); setHints(hints - 1); return; } }
    for (let c = 0; c < p.w; c++) { const s = solveLine(p.cols[c], known(colLine(c))); if (s) for (let r = 0; r < p.h; r++) if (s[r] !== -1 && g[r][c] === 0) { set(r, c, s[r] === 1 ? 1 : 2); setHints(hints - 1); return; } }
    for (let r = 0; r < p.h; r++) for (let c = 0; c < p.w; c++) if ((g[r][c] === 1) !== (p.sol[r][c] === 1)) { setG(g.map((row, i) => row.map((x, j) => (i === r && j === c ? (p.sol[r][c] ? 1 : 2) : x)))); setHints(hints - 1); return; }
  };
  // Cells fill the space left after the row clues, between 16 and 40 px
  const clueW = Math.max(...p.rows.map((x) => (x.length ? x.join(" ") : "0").length)) * 8 + 14;
  const cellPx = boxW ? Math.max(16, Math.min(40, Math.floor((boxW - clueW) / p.w))) : p.w <= 5 ? 44 : p.w <= 10 ? 30 : p.w <= 15 ? 22 : 17;
  const secs = Math.max(0, Math.floor(((solved ? now : now) - t0) / 1000));
  return (
    <Panel>
      <LevelPicker game="nonograms" value={tier} onChange={setTier} />
      <div className="flex flex-wrap justify-center gap-3">
        <Stat k="Size" v={`${p.w}×${p.h}`} /><Stat k="Time" v={`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`} />
        {cfg.lives > 0 && <Stat k="Lives" v={"●".repeat(Math.max(0, lives)) || "0"} />}{cfg.check && <Stat k="Mistakes" v={errors} />}
        <Btn onClick={fresh}>New puzzle</Btn>
      </div>
      <div className="flex gap-2" role="radiogroup" aria-label="Tool">
        <Btn active={mode === 1} onClick={() => setMode(1)}>■ Fill</Btn><Btn active={mode === 2} onClick={() => setMode(2)}>✕ Cross out</Btn>
        <Btn onClick={() => setG(p.sol.map((r) => r.map(() => 0 as Mark)))}>Clear</Btn>{hints > 0 && <Btn onClick={hint}>Hint ({hints > 50 ? "∞" : hints})</Btn>}
      </div>
      <div ref={boxRef} className="w-full overflow-auto">
        <table className="mx-auto touch-none select-none border-collapse" onPointerUp={() => (paint.current = null)} onPointerLeave={() => { paint.current = null; setHov(null); }}>
          <thead><tr><th />{p.cols.map((cl, c) => <th key={c} scope="col" className={`px-0 pb-1 align-bottom font-mono text-[12px] font-normal leading-tight sm:text-[13px] ${hov?.[1] === c ? "text-flame" : colDone(c) ? "text-ash/60" : "text-sand"}`} style={{ width: cellPx }}>{(cl.length ? cl : [0]).map((n, i) => <div key={i}>{n}</div>)}</th>)}</tr></thead>
          <tbody>{g.map((row, r) => (
            <tr key={r}>
              <th scope="row" className={`whitespace-nowrap pr-2 text-right font-mono text-[12px] font-normal sm:text-[13px] ${hov?.[0] === r ? "text-flame" : rowDone(r) ? "text-ash/60" : "text-sand"}`}>{(p.rows[r].length ? p.rows[r] : [0]).join(" ")}</th>
              {row.map((v, c) => (
                <td key={c} className="p-0">
                  <button aria-label={`Row ${r + 1} column ${c + 1}, ${v === 1 ? "filled" : v === 2 ? "crossed" : "blank"}`}
                    onPointerDown={(e) => { (e.target as HTMLElement).releasePointerCapture?.(e.pointerId); const nv: Mark = e.button === 2 ? (v === 2 ? 0 : 2) : v === mode ? 0 : mode; paint.current = nv; set(r, c, nv); }}
                    onPointerEnter={() => { setHov([r, c]); if (paint.current !== null) set(r, c, paint.current); }}
                    onPointerMove={(e) => { if (paint.current === null || e.pointerType === "mouse") return; const el = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest("[data-rc]"); const rc = el?.getAttribute("data-rc"); if (rc) { const [rr, cc] = rc.split(",").map(Number); set(rr, cc, paint.current); } }}
                    onContextMenu={(e) => e.preventDefault()} data-rc={`${r},${c}`}
                    style={{ width: cellPx, height: cellPx }}
                    className={`block border border-ridge/70 ${c % 5 === 4 ? "border-r-sand/50" : ""} ${r % 5 === 4 ? "border-b-sand/50" : ""} ${v === 1 ? (solved ? "bg-flame" : "bg-bone") : hov && (hov[0] === r || hov[1] === c) ? "bg-ridge/60" : "bg-night"} ${wrong === `${r},${c}` ? "bg-[#7a2a20]" : ""} text-xs text-ash`}>
                    {v === 2 ? "✕" : ""}
                  </button>
                </td>
              ))}
            </tr>
          ))}</tbody>
        </table>
      </div>
      {solved && <p className="font-display text-2xl text-flame">Solved in {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}. Every cell was provable.</p>}
      {failed && <p className="font-display text-2xl text-flame">Out of lives. The picture was there to be proved; try again.</p>}
      <p className="max-w-md text-center text-xs text-ash">Numbers are the lengths of filled runs in that row or column, in order, with at least one gap between runs. Drag to paint. Right-click (or use Cross out) to mark cells you know are empty. Every puzzle here can be solved by logic alone.</p>
    </Panel>
  );
}
