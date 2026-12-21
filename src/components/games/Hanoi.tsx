"use client";
import { useState } from "react";
import { Btn, Panel, Stat } from "./ui";
export default function Hanoi() {
  const [n, setN] = useState(4);
  const init = (k: number) => [Array.from({ length: k }, (_, i) => k - i), [] as number[], [] as number[]];
  const [pegs, setPegs] = useState<number[][]>(init(4));
  const [sel, setSel] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const reset = (k = n) => { setN(k); setPegs(init(k)); setSel(null); setMoves(0); };
  const won = pegs[2].length === n;
  const click = (i: number) => {
    if (won) return;
    if (sel === null) { if (pegs[i].length) setSel(i); return; }
    if (sel === i) { setSel(null); return; }
    const from = pegs[sel], to = pegs[i];
    const d = from[from.length - 1];
    if (to.length && to[to.length - 1] < d) { setSel(null); return; }
    const next = pegs.map((p) => [...p]); next[sel].pop(); next[i].push(d);
    setPegs(next); setSel(null); setMoves(moves + 1);
  };
  return (
    <Panel>
      <div className="flex flex-wrap gap-2">{[3, 4, 5, 6].map((k) => <Btn key={k} active={k === n} onClick={() => reset(k)}>{k} discs</Btn>)}</div>
      <div className="flex gap-3"><Stat k="Moves" v={moves} /><Stat k="Minimum" v={2 ** n - 1} /></div>
      <div className="grid w-full max-w-2xl grid-cols-3 gap-2">
        {pegs.map((p, i) => (
          <button key={i} onClick={() => click(i)} aria-label={`Peg ${i + 1}`} className={`relative flex h-64 flex-col-reverse items-center gap-1 rounded-2xl border pb-2 transition ${sel === i ? "border-flame bg-ridge/60" : "border-ridge bg-dusk hover:border-dune"}`}>
            <span className="absolute bottom-2 top-4 w-1.5 rounded bg-ridge" />
            {p.map((d) => <span key={d} style={{ width: `${28 + d * 11}%`, background: `hsl(${28 + d * 6} 70% ${45 + d * 3}%)` }} className="z-10 h-6 rounded-md shadow" />)}
          </button>
        ))}
      </div>
      {won && <p className="font-display text-2xl text-flame">{moves === 2 ** n - 1 ? "Perfect. The Guild bows." : "Solved. Can you do it in fewer?"}</p>}
    </Panel>
  );
}
