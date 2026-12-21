"use client";
import { useEffect, useState } from "react";
import { Btn, Panel, Stat } from "./ui";
type G = number[];
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const ok = (g: G, i: number, v: number) => { const r = Math.floor(i / 9), c = i % 9; for (let k = 0; k < 9; k++) { if (g[r * 9 + k] === v || g[k * 9 + c] === v) return false; } const br = r - (r % 3), bc = c - (c % 3); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (g[(br + a) * 9 + bc + b] === v) return false; return true; };
function fill(g: G): boolean { const i = g.indexOf(0); if (i < 0) return true; for (const v of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) if (ok(g, i, v)) { g[i] = v; if (fill(g)) return true; g[i] = 0; } return false; }
function count(g: G, lim = 2): number { const i = g.indexOf(0); if (i < 0) return 1; let n = 0; for (let v = 1; v <= 9 && n < lim; v++) if (ok(g, i, v)) { g[i] = v; n += count(g, lim - n); g[i] = 0; } return n; }
function make(holes: number) {
  const sol: G = Array(81).fill(0); fill(sol);
  const p = [...sol]; let removed = 0;
  for (const i of shuffle([...Array(81).keys()])) { if (removed >= holes) break; const keep = p[i]; p[i] = 0; if (count([...p]) !== 1) p[i] = keep; else removed++; }
  return { sol, puzzle: p };
}
export default function Sudoku() {
  const [lv, setLv] = useState(40);
  const [d, setD] = useState<{ sol: G; puzzle: G } | null>(null);
  const [g, setG] = useState<G>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [notes, setNotes] = useState<Record<number, number[]>>({});
  const [pen, setPen] = useState(true);
  const [errs, setErrs] = useState(0);
  const start = (h = lv) => { setLv(h); const x = make(h); setD(x); setG([...x.puzzle]); setSel(null); setNotes({}); setErrs(0); };
  useEffect(() => start(40), []); // eslint-disable-line
  const put = (v: number) => {
    if (sel === null || !d || d.puzzle[sel]) return;
    if (!pen && v) { const n = new Set(notes[sel] ?? []); n.has(v) ? n.delete(v) : n.add(v); setNotes({ ...notes, [sel]: [...n] }); return; }
    const n = [...g]; n[sel] = v; setG(n);
    if (v && v !== d.sol[sel]) setErrs((e) => e + 1);
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (/^[1-9]$/.test(e.key)) put(+e.key); if (e.key === "Backspace" || e.key === "0") put(0); };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  });
  if (!d) return <Panel><p className="text-ash">Dealing…</p></Panel>;
  const solved = g.every((v, i) => v === d.sol[i]);
  return (
    <Panel>
      <div className="flex flex-wrap justify-center gap-2">{[["Easy", 36], ["Medium", 46], ["Hard", 54]].map(([n, h]) => <Btn key={n} active={lv === h} onClick={() => start(h as number)}>{n}</Btn>)}<Btn active={!pen} onClick={() => setPen(!pen)}>{pen ? "Pen" : "Notes"}</Btn></div>
      <Stat k="Mistakes" v={errs} />
      <div className="grid grid-cols-9 border-2 border-dune">
        {g.map((v, i) => {
          const r = Math.floor(i / 9), c = i % 9, given = !!d.puzzle[i], bad = v && v !== d.sol[i];
          const peer = sel !== null && (Math.floor(sel / 9) === r || sel % 9 === c || (Math.floor(sel / 27) === Math.floor(r / 3) && Math.floor((sel % 9) / 3) === Math.floor(c / 3)));
          return (
            <button key={i} onClick={() => setSel(i)} aria-label={`row ${r + 1} col ${c + 1}`}
              className={`relative flex h-9 w-9 items-center justify-center border-ridge font-mono text-lg sm:h-11 sm:w-11 ${c % 3 === 2 && c < 8 ? "border-r-2 border-r-dune" : "border-r"} ${r % 3 === 2 && r < 8 ? "border-b-2 border-b-dune" : "border-b"} ${sel === i ? "bg-flame/40" : peer ? "bg-ridge" : "bg-dusk"} ${given ? "text-bone" : bad ? "text-red-400" : "text-fremen"}`}>
              {v || (notes[i]?.length ? <span className="grid grid-cols-3 text-[8px] leading-[10px] text-ash">{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => <span key={k}>{notes[i].includes(k) ? k : ""}</span>)}</span> : "")}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap justify-center gap-1.5">{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <Btn key={n} onClick={() => put(n)}>{n}</Btn>)}<Btn onClick={() => put(0)}>Erase</Btn></div>
      {solved && <p className="font-display text-2xl text-flame">Solved with {errs} mistakes. Mentat approved.</p>}
    </Panel>
  );
}
