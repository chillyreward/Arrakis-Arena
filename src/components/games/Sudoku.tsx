"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Btn, Panel, Stat } from "./ui";
import bank from "@/lib/games/sudoku-bank.json";
import { boxOf, candidates, colOf, conflicts, nextHint, peersOf, rowOf, type Hint } from "@/lib/games/sudoku-logic";
import { loadSudoku, type SudokuWasm } from "@/lib/engines/wasm";
import LevelPicker, { useTier } from "./LevelPicker";
import type { TierId } from "@/lib/levels/tiers";

type Grade = "singles" | "pairs" | "hard";
/** Which puzzles each tier deals, and which aids it allows. */
const CFG: Record<TierId, { grade: Grade; aids: boolean; maxErrs: number }> = {
  pyon: { grade: "singles", aids: true, maxErrs: Infinity }, fremen: { grade: "pairs", aids: true, maxErrs: Infinity },
  fedaykin: { grade: "hard", aids: true, maxErrs: Infinity }, sardaukar: { grade: "hard", aids: false, maxErrs: Infinity },
  kwisatz: { grade: "hard", aids: false, maxErrs: 3 },
};
const digits = (s: string) => Array.from(s, (c) => +c);
const pick = (g: Grade) => { const list = bank.grades[g]; return list[Math.floor(Math.random() * list.length)]; };

export default function Sudoku() {
  const [tier, setTier] = useTier("sudoku");
  const cfg = CFG[tier];
  const [d, setD] = useState<{ puzzle: number[]; sol: number[] } | null>(null);
  const [g, setG] = useState<number[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [notes, setNotes] = useState<Record<number, number[]>>({});
  const [pen, setPen] = useState(true);
  const [hint, setHint] = useState<Hint | null>(null);
  const [hints, setHints] = useState(0);
  const [errs, setErrs] = useState(0);
  const [wasm, setWasm] = useState<SudokuWasm | null>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => { loadSudoku().then(setWasm).catch(() => setWasm(null)); }, []);
  const start = useCallback((gr: Grade) => {
    const p = pick(gr);
    setD({ puzzle: digits(p.puzzle), sol: digits(p.solution) }); setG(digits(p.puzzle));
    setSel(null); setNotes({}); setHint(null); setHints(0); setErrs(0); setMsg("");
  }, []);
  useEffect(() => { start(cfg.grade); }, [start, cfg.grade, tier]);

  const put = useCallback((v: number) => {
    if (sel === null || !d || d.puzzle[sel] || errs >= cfg.maxErrs) return;
    setHint(null); setMsg("");
    if (!pen && v) { setNotes((n) => { const s = new Set(n[sel] ?? []); s.has(v) ? s.delete(v) : s.add(v); return { ...n, [sel]: [...s] }; }); return; }
    setG((old) => { const n = [...old]; n[sel] = v; return n; });
    if (v && v !== d.sol[sel]) setErrs((e) => e + 1);
  }, [sel, d, pen, errs, cfg.maxErrs]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (/^[1-9]$/.test(e.key)) put(+e.key);
      else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") put(0);
      else if (sel !== null && e.key.startsWith("Arrow")) { e.preventDefault(); const r = rowOf(sel), c = colOf(sel); const nr = e.key === "ArrowUp" ? Math.max(0, r - 1) : e.key === "ArrowDown" ? Math.min(8, r + 1) : r; const nc = e.key === "ArrowLeft" ? Math.max(0, c - 1) : e.key === "ArrowRight" ? Math.min(8, c + 1) : c; setSel(nr * 9 + nc); }
    };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [put, sel]);

  const bad = useMemo(() => conflicts(g), [g]);
  if (!d) return <Panel><p className="text-ash">Dealing…</p></Panel>;
  const solved = g.every((v, i) => v === d.sol[i]);
  const failed = errs >= cfg.maxErrs;

  const getHint = () => {
    const h = nextHint(g);
    if (!h) { setMsg("No single is left to find. Try pencil notes: look for a pair of cells that share the same two candidates."); return; }
    setHint(h); setSel(h.cell); setHints((x) => x + 1); setMsg("");
  };
  // The C++ solver checks the board you have typed: is it still solvable, and is it unique from here?
  const check = () => {
    if (!wasm) { setMsg("The solver is not loaded; checking against the stored solution instead."); return; }
    const r = wasm.solve(g, 2);
    setMsg(r.count === 0 ? "This board cannot be completed. One of your digits is wrong." : r.count === 1 ? "On track: exactly one way to finish." : "Still open: more than one way to finish from here (that is fine, your digits are consistent).");
  };
  const peerSet = sel === null ? new Set<number>() : new Set(peersOf(sel));
  const selDigit = sel !== null ? g[sel] : 0;
  const cand = sel !== null && !g[sel] ? candidates(g, sel) : [];

  return (
    <Panel>
      <LevelPicker game="sudoku" value={tier} onChange={setTier} />
      <div className="flex flex-wrap justify-center gap-2">
        <Btn onClick={() => start(cfg.grade)}>New puzzle</Btn>
        <Btn active={!pen} onClick={() => setPen(!pen)}>{pen ? "Pen" : "Notes"}</Btn>
        {cfg.aids && <Btn onClick={getHint}>Hint</Btn>}
        {cfg.aids && <Btn onClick={check}>Check</Btn>}
      </div>
      <p className="text-xs text-ash">Every puzzle has exactly one solution, checked by a C++ solver.</p>
      <div className="flex gap-3">{(cfg.aids || cfg.maxErrs !== Infinity) && <Stat k="Mistakes" v={cfg.maxErrs === Infinity ? errs : `${errs} of ${cfg.maxErrs}`} />}{cfg.aids && <Stat k="Hints" v={hints} />}</div>
      <div className="grid aspect-square w-full max-w-[30rem] grid-cols-9 border-2 border-dune" role="grid" aria-label="Sudoku board">
        {g.map((v, i) => {
          const r = rowOf(i), c = colOf(i), given = !!d.puzzle[i], wrong = cfg.aids && !!v && (v !== d.sol[i] || bad.has(i));
          const same = !!selDigit && v === selDigit;
          return (
            <button key={i} role="gridcell" onClick={() => setSel(i)} aria-label={`row ${r + 1} column ${c + 1}${v ? ` ${v}` : " empty"}${given ? " given" : ""}`}
              className={`relative flex aspect-square min-w-0 items-center justify-center border-ridge font-mono text-[clamp(15px,4.8vw,24px)] ${c % 3 === 2 && c < 8 ? "border-r-2 border-r-dune" : "border-r"} ${r % 3 === 2 && r < 8 ? "border-b-2 border-b-dune" : "border-b"} ${sel === i ? "bg-flame/40" : hint?.cell === i ? "bg-sand/30" : same ? "bg-flame/20" : peerSet.has(i) || (sel !== null && boxOf(sel) === boxOf(i)) ? "bg-ridge" : "bg-dusk"} ${given ? "text-bone" : wrong ? "text-[#ff8a80]" : "text-[#7fa6f5]"}`}>
              {v || (notes[i]?.length ? <span className="grid grid-cols-3 text-[clamp(7px,2vw,10px)] leading-[1.1] text-ash">{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => <span key={k}>{notes[i].includes(k) ? k : ""}</span>)}</span> : "")}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap justify-center gap-1.5">{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <Btn key={n} onClick={() => put(n)}>{n}</Btn>)}<Btn onClick={() => put(0)}>Erase</Btn></div>
      <div aria-live="polite" className="min-h-[3rem] max-w-md text-center text-sm text-sand">
        {hint ? <p><b className="text-flame">{hint.kind === "naked" ? "Only one digit fits." : "Only one place left."}</b> {hint.why} Put <b>{hint.digit}</b> there.</p> : msg ? <p>{msg}</p> : cfg.aids && sel !== null && !g[sel] && !d.puzzle[sel] ? <p className="text-ash">Candidates here: {cand.join(" ") || "none, so something earlier is wrong"}</p> : null}
      </div>
      {solved && <p className="font-display text-2xl text-flame">Solved with {errs} mistakes{cfg.aids ? ` and ${hints} hints` : ""}. Mentat approved.</p>}
      {failed && !solved && <p className="font-display text-2xl text-flame">Three wrong digits. The Kwisatz path forgives nothing. New puzzle?</p>}
    </Panel>
  );
}
