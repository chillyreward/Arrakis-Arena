"use client";
import { useEffect, useState } from "react";
import { Btn, Panel, Stat } from "./ui";
const SYM = ["🜂", "🜄", "🜁", "🜃", "☉", "☽", "✦", "❖"];
const deal = () => [...SYM, ...SYM].map((s, i) => ({ id: i, s })).sort(() => Math.random() - 0.5);
export default function Memory() {
  const [cards, setCards] = useState<{ id: number; s: string }[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [moves, setMoves] = useState(0);
  useEffect(() => setCards(deal()), []);
  const flip = (i: number) => {
    if (open.length === 2 || open.includes(i) || done.has(i)) return;
    const o = [...open, i]; setOpen(o);
    if (o.length === 2) {
      setMoves((m) => m + 1);
      if (cards[o[0]].s === cards[o[1]].s) { setDone(new Set([...done, ...o])); setOpen([]); }
      else setTimeout(() => setOpen([]), 800);
    }
  };
  const again = () => { setCards(deal()); setOpen([]); setDone(new Set()); setMoves(0); };
  return (
    <Panel>
      <div className="flex gap-3"><Stat k="Moves" v={moves} /><Stat k="Pairs" v={`${done.size / 2}/8`} /><Btn onClick={again}>New deal</Btn></div>
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {cards.map((c, i) => {
          const show = open.includes(i) || done.has(i);
          return <button key={c.id} onClick={() => flip(i)} aria-label={show ? c.s : "Hidden card"} className={`flex h-20 w-16 items-center justify-center rounded-xl border text-3xl transition sm:h-24 sm:w-20 ${show ? "border-flame bg-ridge text-flame" : "border-ridge bg-dusk text-transparent hover:border-dune"} ${done.has(i) ? "opacity-60" : ""}`}>{show ? c.s : "·"}</button>;
        })}
      </div>
      {done.size === 16 && <p className="font-display text-2xl text-flame">Perfect recall in {moves} moves.</p>}
    </Panel>
  );
}
