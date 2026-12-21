"use client";
import { Chess, type Square } from "chess.js";
import { useEffect, useRef, useState } from "react";
import { Btn, Panel, Stat } from "./ui";
const V: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const GL: Record<string, string> = { wp: "♟", wn: "♞", wb: "♝", wr: "♜", wq: "♛", wk: "♚", bp: "♟", bn: "♞", bb: "♝", br: "♜", bq: "♛", bk: "♚" };
const evalB = (c: Chess) => { let s = 0; for (const r of c.board()) for (const p of r) if (p) s += (p.color === "w" ? 1 : -1) * V[p.type]; return s; };
function search(c: Chess, d: number, a: number, b: number, max: boolean): number {
  if (d === 0 || c.isGameOver()) { if (c.isCheckmate()) return max ? -99999 - d : 99999 + d; if (c.isDraw()) return 0; return evalB(c); }
  const ms = c.moves({ verbose: true }).sort((x, y) => (y.captured ? 1 : 0) - (x.captured ? 1 : 0));
  let best = max ? -Infinity : Infinity;
  for (const m of ms) { c.move(m); const v = search(c, d - 1, a, b, !max); c.undo(); if (max) { best = Math.max(best, v); a = Math.max(a, v); } else { best = Math.min(best, v); b = Math.min(b, v); } if (b <= a) break; }
  return best;
}
export default function ChessGame() {
  const g = useRef(new Chess());
  const [, bump] = useState(0);
  const [sel, setSel] = useState<Square | null>(null);
  const [depth, setDepth] = useState(2);
  const [log, setLog] = useState<string[]>([]);
  const c = g.current;
  const refresh = () => { setLog(c.history()); bump((n) => n + 1); };
  const botMove = () => {
    if (c.isGameOver()) return;
    let best: string | null = null, bv = Infinity;
    for (const m of c.moves({ verbose: true }).sort(() => Math.random() - 0.5)) { c.move(m); const v = search(c, depth - 1, -Infinity, Infinity, true); c.undo(); if (v < bv) { bv = v; best = m.san; } }
    if (best) c.move(best); refresh();
  };
  const click = (sq: Square) => {
    if (c.turn() !== "w" || c.isGameOver()) return;
    if (sel) {
      const m = c.moves({ square: sel, verbose: true }).find((x) => x.to === sq);
      if (m) { c.move({ from: sel, to: sq, promotion: "q" }); setSel(null); refresh(); setTimeout(botMove, 250); return; }
    }
    const p = c.get(sq); setSel(p && p.color === "w" ? sq : null);
  };
  useEffect(() => () => void 0, []);
  const legal = sel ? c.moves({ square: sel, verbose: true }).map((m) => m.to) : [];
  const status = c.isCheckmate() ? (c.turn() === "w" ? "Checkmate. The bot wins." : "Checkmate. You win.") : c.isDraw() ? "Draw." : c.inCheck() ? "Check!" : c.turn() === "w" ? "Your move (white)." : "Bot thinking…";
  const files = "abcdefgh";
  return (
    <Panel>
      <div className="flex flex-wrap items-center justify-center gap-2">{[["Apprentice", 1], ["Mentat", 2], ["Kwisatz", 3]].map(([n, d]) => <Btn key={n} active={depth === d} onClick={() => setDepth(d as number)}>{n}</Btn>)}<Btn onClick={() => { c.reset(); setSel(null); refresh(); }}>New game</Btn><Btn onClick={() => { c.undo(); c.undo(); setSel(null); refresh(); }}>Take back</Btn></div>
      <div className="grid grid-cols-8 overflow-hidden rounded-xl border-2 border-dune">
        {c.board().map((row, r) => row.map((p, f) => {
          const sq = (files[f] + (8 - r)) as Square, dark = (r + f) % 2 === 1;
          return <button key={sq} onClick={() => click(sq)} aria-label={sq} className={`relative flex h-10 w-10 items-center justify-center text-3xl sm:h-14 sm:w-14 sm:text-4xl ${dark ? "bg-[#8a5a2b]" : "bg-[#e6cfa3]"} ${sel === sq ? "!bg-flame" : ""}`}>
            {p && <span className={p.color === "w" ? "text-[#fffaf0] [text-shadow:0_0_2px_#000,0_1px_2px_#000]" : "text-night"}>{GL[p.color + p.type]}</span>}
            {legal.includes(sq) && <span className="absolute h-3 w-3 rounded-full bg-fremen/70" />}
          </button>;
        }))}
      </div>
      <div className="flex gap-3"><Stat k="Status" v={status} /><Stat k="Moves" v={Math.ceil(log.length / 2)} /></div>
      <p className="max-w-md text-center font-mono text-xs text-ash">{log.slice(-12).join(" ")}</p>
    </Panel>
  );
}
