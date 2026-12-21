"use client";
import { useEffect, useState } from "react";
import { Btn, Panel, Stat } from "./ui";
import LevelPicker, { useTier } from "./LevelPicker";
import type { TierId } from "@/lib/levels/tiers";

const CFG: Record<TierId, { draw: 1 | 3; passes: number; undo: boolean }> = {
  pyon: { draw: 1, passes: Infinity, undo: true }, fremen: { draw: 1, passes: Infinity, undo: false },
  fedaykin: { draw: 3, passes: Infinity, undo: false }, sardaukar: { draw: 3, passes: 3, undo: false },
  kwisatz: { draw: 3, passes: 1, undo: false },
};
type Card = { s: number; r: number; up: boolean }; // s 0..3 (♠♥♦♣), r 1..13
const SUITS = ["♠", "♥", "♦", "♣"]; const RANKS = ["", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const red = (c: Card) => c.s === 1 || c.s === 2;
interface S { stock: Card[]; waste: Card[]; found: Card[][]; tab: Card[][] }
function deal(): S {
  const d: Card[] = []; for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) d.push({ s, r, up: false });
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  const tab: Card[][] = []; for (let c = 0; c < 7; c++) { const col = d.splice(0, c + 1); col[c].up = true; tab.push(col); }
  return { stock: d, waste: [], found: [[], [], [], []], tab };
}
type Sel = { from: "waste" } | { from: "tab"; col: number; idx: number } | null;
export default function Solitaire() {
  const [tier, setTier] = useTier("solitaire");
  const cfg = CFG[tier];
  const [st, setStRaw] = useState<S | null>(null);
  const [sel, setSel] = useState<Sel>(null);
  const [moves, setMoves] = useState(0);
  const [pass, setPass] = useState(1); // which pass through the stock we are on
  const [hist, setHist] = useState<{ st: S; moves: number; pass: number }[]>([]);
  const newDeal = () => { setStRaw(deal()); setSel(null); setMoves(0); setPass(1); setHist([]); };
  useEffect(newDeal, [tier]); // eslint-disable-line react-hooks/exhaustive-deps
  /** Every change goes through here, so Pyon can undo it. */
  const setSt = (n: S, mv = moves, ps = pass) => { if (st && cfg.undo) setHist((h) => [...h.slice(-199), { st, moves, pass }]); setStRaw(n); setMoves(mv); setPass(ps); };
  if (!st) return <Panel><p className="text-ash">Dealing…</p></Panel>;
  const clone = (): S => ({ stock: st.stock.map((c) => ({ ...c })), waste: st.waste.map((c) => ({ ...c })), found: st.found.map((f) => f.map((c) => ({ ...c }))), tab: st.tab.map((t) => t.map((c) => ({ ...c }))) });
  const held = (n: S): Card[] => !sel ? [] : sel.from === "waste" ? [n.waste[n.waste.length - 1]] : n.tab[sel.col].slice(sel.idx);
  const take = (n: S) => { if (!sel) return; if (sel.from === "waste") n.waste.pop(); else { n.tab[sel.col].splice(sel.idx); const t = n.tab[sel.col]; if (t.length && !t[t.length - 1].up) t[t.length - 1].up = true; } };
  const canRecycle = pass < cfg.passes;
  const draw = () => {
    const n = clone();
    if (n.stock.length) { for (let k = 0; k < cfg.draw && n.stock.length; k++) { const c = n.stock.pop()!; c.up = true; n.waste.push(c); } setSt(n); }
    else if (n.waste.length && canRecycle) { n.stock = n.waste.reverse().map((c) => ({ ...c, up: false })); n.waste = []; setSt(n, moves, pass + 1); }
    setSel(null);
  };
  const toFound = (fi?: number) => {
    const n = clone(); const h = held(n); if (h.length !== 1) return; const c = h[0];
    const i = fi ?? n.found.findIndex((f) => (f.length ? f[0].s === c.s && f[f.length - 1].r === c.r - 1 : c.r === 1));
    if (i < 0) return; const f = n.found[i];
    if (f.length ? !(f[0].s === c.s && f[f.length - 1].r === c.r - 1) : c.r !== 1) return;
    take(n); f.push(c); setSt(n, moves + 1); setSel(null);
  };
  const toCol = (ci: number) => {
    const n = clone(); const h = held(n); if (!h.length) return; const t = n.tab[ci]; const top = t[t.length - 1];
    const ok = top ? top.up && red(top) !== red(h[0]) && top.r === h[0].r + 1 : h[0].r === 13;
    if (!ok || (sel?.from === "tab" && sel.col === ci)) { setSel(null); return; }
    take(n); n.tab[ci].push(...h); setSt(n, moves + 1); setSel(null);
  };
  const face = (c: Card, active: boolean) => (
    <div className={`flex h-14 w-10 flex-col items-start rounded-md border bg-bone px-1 text-xs font-bold sm:h-20 sm:w-14 sm:text-sm ${active ? "border-flame ring-2 ring-flame" : "border-dune"} ${red(c) ? "text-[#b3321f]" : "text-night"}`}><span>{RANKS[c.r]}</span><span>{SUITS[c.s]}</span></div>
  );
  const back = <div className="h-14 w-10 rounded-md border border-dune bg-gradient-to-br from-fremen to-night sm:h-20 sm:w-14" />;
  const won = st.found.every((f) => f.length === 13);
  return (
    <Panel>
      <LevelPicker game="solitaire" value={tier} onChange={setTier} />
      <div className="flex flex-wrap justify-center gap-3"><Stat k="Moves" v={moves} /><Stat k="Pass" v={cfg.passes === Infinity ? pass : `${pass} of ${cfg.passes}`} /><Btn onClick={newDeal}>New deal</Btn>
        {cfg.undo && <Btn onClick={() => { const last = hist[hist.length - 1]; if (!last) return; setHist(hist.slice(0, -1)); setStRaw(last.st); setMoves(last.moves); setPass(last.pass); setSel(null); }}>Undo</Btn>}</div>
      <div className="flex w-full max-w-xl justify-between gap-1">
        <div className="flex gap-1">
          <button onClick={draw} aria-label={st.stock.length ? `Stock, ${st.stock.length} cards` : canRecycle ? "Turn the waste over" : "Stock empty, no passes left"}>{st.stock.length ? back : <div className="flex h-14 w-10 items-center justify-center rounded-md border border-dashed border-ash text-lg text-ash sm:h-20 sm:w-14">{canRecycle && st.waste.length ? "↻" : ""}</div>}</button>
          <button onClick={() => st.waste.length && setSel(sel?.from === "waste" ? null : { from: "waste" })} aria-label="Waste">{st.waste.length ? face(st.waste[st.waste.length - 1], sel?.from === "waste") : <div className="h-14 w-10 sm:h-20 sm:w-14" />}</button>
        </div>
        <div className="flex gap-1">{st.found.map((f, i) => <button key={i} onClick={() => toFound(i)} aria-label={`Foundation ${i + 1}`}>{f.length ? face(f[f.length - 1], false) : <div className="flex h-14 w-10 items-center justify-center rounded-md border border-dashed border-ash text-ash sm:h-20 sm:w-14">A</div>}</button>)}</div>
      </div>
      <div className="flex w-full max-w-xl justify-between gap-1">
        {st.tab.map((col, ci) => (
          <div key={ci} className="relative w-10 sm:w-14" style={{ height: Math.max(288, 80 + col.length * 20) }} onClick={() => !col.length && toCol(ci)}>
            {!col.length && <div className="h-14 w-10 rounded-md border border-dashed border-ash sm:h-20 sm:w-14" />}
            {col.map((c, idx) => (
              <button key={idx} style={{ top: idx * 20 }} className="absolute left-0" onClick={(e) => { e.stopPropagation(); if (!c.up) return; if (sel?.from === "tab" && sel.col === ci && sel.idx === idx) { toFound(); return; } if (sel && !(sel.from === "tab" && sel.col === ci)) { toCol(ci); return; } setSel({ from: "tab", col: ci, idx }); }}>
                {c.up ? face(c, sel?.from === "tab" && sel.col === ci && idx >= sel.idx) : back}
              </button>
            ))}
          </div>
        ))}
      </div>
      <p className="text-xs text-ash">Click a card, then a pile. Click it twice to send it to a foundation.</p>
      {won && <p className="font-display text-2xl text-flame">Patience rewarded.</p>}
    </Panel>
  );
}
