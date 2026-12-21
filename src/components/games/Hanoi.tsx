"use client";
import { useEffect, useState } from "react";
import { Btn, Panel, Stat } from "./ui";
import LevelPicker, { useTier } from "./LevelPicker";
import type { TierId } from "@/lib/levels/tiers";

const CFG: Record<TierId, { n: number; strict: "none" | "finish" | "fail" }> = {
  pyon: { n: 3, strict: "none" }, fremen: { n: 4, strict: "none" }, fedaykin: { n: 5, strict: "none" },
  sardaukar: { n: 6, strict: "finish" }, kwisatz: { n: 8, strict: "fail" },
};
const init = (k: number) => [Array.from({ length: k }, (_, i) => k - i), [] as number[], [] as number[]];
export default function Hanoi() {
  const [tier, setTier] = useTier("hanoi");
  const { n, strict } = CFG[tier];
  const min = 2 ** n - 1;
  const [pegs, setPegs] = useState<number[][]>(init(n));
  const [sel, setSel] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [note, setNote] = useState("");
  const reset = () => { setPegs(init(n)); setSel(null); setMoves(0); setNote(""); };
  useEffect(reset, [n]); // eslint-disable-line react-hooks/exhaustive-deps
  const won = pegs[2].length === n;
  const failed = strict === "fail" && moves > min;
  const click = (i: number) => {
    if (won || failed) return;
    if (sel === null) { if (pegs[i].length) setSel(i); return; }
    if (sel === i) { setSel(null); return; }
    const from = pegs[sel], to = pegs[i];
    const d = from[from.length - 1];
    if (to.length && to[to.length - 1] < d) { setSel(null); setNote("A larger disc cannot sit on a smaller one."); return; }
    const next = pegs.map((p) => [...p]); next[sel].pop(); next[i].push(d);
    setPegs(next); setSel(null); setMoves(moves + 1); setNote("");
  };
  const h = n > 6 ? "h-5" : "h-6";
  return (
    <Panel>
      <LevelPicker game="hanoi" value={tier} onChange={setTier} />
      <div className="flex gap-3"><Stat k="Moves" v={moves} /><Stat k="Minimum" v={min} /><Btn onClick={reset}>Restart</Btn></div>
      <div className="grid w-full max-w-2xl grid-cols-3 gap-2">
        {pegs.map((p, i) => (
          <button key={i} onClick={() => click(i)} aria-label={`Peg ${i + 1}, ${p.length} discs${sel === i ? ", selected" : ""}`} className={`relative flex h-64 flex-col-reverse items-center gap-1 rounded-2xl border pb-2 transition ${sel === i ? "border-flame bg-ridge/60" : "border-ridge bg-dusk hover:border-dune"}`}>
            <span className="absolute bottom-2 top-4 w-1.5 rounded bg-ridge" />
            {p.map((d) => <span key={d} style={{ width: `${20 + (d / n) * 76}%`, background: `hsl(${28 + d * 4} 70% ${42 + d * 3}%)` }} className={`z-10 ${h} rounded-md shadow`} />)}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="min-h-6 text-sm text-dune">{note}</p>
      {won && <p className="font-display text-2xl text-flame">{moves === min ? "Perfect. The Guild bows." : strict === "finish" ? `Solved in ${moves}, but Sardaukar demands ${min}. Again.` : "Solved. Can you do it in fewer?"}</p>}
      {failed && !won && <p className="font-display text-2xl text-flame">One move too many. The Kwisatz path has no wasted steps.</p>}
    </Panel>
  );
}
