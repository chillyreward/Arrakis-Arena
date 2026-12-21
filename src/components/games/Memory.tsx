"use client";
import { useEffect, useRef, useState } from "react";
import { Btn, Panel, Stat } from "./ui";
import LevelPicker, { useTier } from "./LevelPicker";
import type { TierId } from "@/lib/levels/tiers";

// Distinct, widely supported symbols (planets, signs, simple shapes)
const SYM = ["☉", "☽", "☿", "♀", "♂", "♃", "♄", "♅", "♆", "✦", "❖", "★", "◆", "▲", "●", "■", "✚", "⬟"];
const CFG: Record<TierId, { pairs: number; flipBack: number; peek: number; cols: string }> = {
  pyon: { pairs: 6, flipBack: 900, peek: 3000, cols: "grid-cols-4" }, fremen: { pairs: 8, flipBack: 800, peek: 0, cols: "grid-cols-4" },
  fedaykin: { pairs: 10, flipBack: 700, peek: 0, cols: "grid-cols-4 sm:grid-cols-5" }, sardaukar: { pairs: 12, flipBack: 500, peek: 0, cols: "grid-cols-4 sm:grid-cols-6" },
  kwisatz: { pairs: 18, flipBack: 350, peek: 0, cols: "grid-cols-6" },
};
/** Fisher-Yates: every order equally likely (sorting by a random comparator is not). */
const deal = (pairs: number) => {
  const d = [...SYM.slice(0, pairs), ...SYM.slice(0, pairs)].map((s, i) => ({ id: i, s }));
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
};
export default function Memory() {
  const [tier, setTier] = useTier("memory");
  const cfg = CFG[tier];
  const [cards, setCards] = useState<{ id: number; s: string }[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [moves, setMoves] = useState(0);
  const [peeking, setPeeking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const again = () => {
    clearTimeout(timer.current);
    setCards(deal(cfg.pairs)); setOpen([]); setDone(new Set()); setMoves(0);
    if (cfg.peek) { setPeeking(true); timer.current = setTimeout(() => setPeeking(false), cfg.peek); } else setPeeking(false);
  };
  useEffect(again, [tier]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => clearTimeout(timer.current), []);
  const flip = (i: number) => {
    if (peeking || open.length === 2 || open.includes(i) || done.has(i)) return;
    const o = [...open, i]; setOpen(o);
    if (o.length === 2) {
      setMoves((m) => m + 1);
      if (cards[o[0]].s === cards[o[1]].s) { setDone(new Set([...done, ...o])); setOpen([]); }
      else timer.current = setTimeout(() => setOpen([]), cfg.flipBack);
    }
  };
  const small = cfg.pairs > 12;
  return (
    <Panel>
      <LevelPicker game="memory" value={tier} onChange={setTier} />
      <div className="flex gap-3"><Stat k="Moves" v={moves} /><Stat k="Pairs" v={`${done.size / 2}/${cfg.pairs}`} /><Btn onClick={again}>New deal</Btn></div>
      <div className={`grid gap-2 sm:gap-3 ${cfg.cols}`}>
        {cards.map((c, i) => {
          const show = peeking || open.includes(i) || done.has(i);
          return <button key={c.id} onClick={() => flip(i)} aria-label={show ? `Card ${c.s}` : "Hidden card"} className={`flex items-center justify-center rounded-xl border transition ${small ? "h-14 w-11 text-xl sm:h-16 sm:w-14" : "h-20 w-16 text-3xl sm:h-24 sm:w-20"} ${show ? "border-flame bg-ridge text-flame" : "border-ridge bg-dusk text-transparent hover:border-dune"} ${done.has(i) ? "opacity-60" : ""}`}>{show ? c.s : "·"}</button>;
        })}
      </div>
      {peeking && <p className="text-sm text-dune">Look closely. They turn over in a moment.</p>}
      {cards.length > 0 && done.size === cards.length && <p className="font-display text-2xl text-flame">Perfect recall in {moves} moves.</p>}
    </Panel>
  );
}
