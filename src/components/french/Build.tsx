"use client";
import { useMemo, useState } from "react";
import { SENTENCES } from "@/lib/french/data";
import { pick, shuffle, touch, unlocked, type Progress } from "@/lib/french/srs";
import { Big, Result } from "./shared";

/** Build the sentence from loose words. */
export default function Build({ p, update, onBack }: { p: Progress; update: (f: (p: Progress) => Progress) => void; onBack: () => void }) {
  const lv = unlocked(p.xp);
  const pool = SENTENCES.filter((s) => lv.includes(s.level));
  const mk = () => { const s = pick(pool); const toks = s.fr.replace(/ ([?!])/g, " $1").split(" "); return { s, toks, order: shuffle(toks.map((_, i) => i)) }; };
  const [q, setQ] = useState(mk);
  const [chosen, setChosen] = useState<number[]>([]);
  const [res, setRes] = useState<null | boolean>(null);
  const [n, setN] = useState(0);
  const [ok, setOk] = useState(0);
  const TOTAL = 8;
  const built = useMemo(() => chosen.map((i) => q.toks[i]).join(" "), [chosen, q]);
  if (n >= TOTAL) return <Result title="Sentences built" lines={[`${ok} of ${TOTAL} first try`]} onAgain={() => { setN(0); setOk(0); setQ(mk()); setChosen([]); }} onBack={onBack} />;

  const check = () => {
    const good = built === q.toks.join(" ");
    setRes(good); if (good) setOk((o) => o + 1);
    update((pp) => ({ ...touch({ ...pp }), xp: pp.xp + (good ? 12 : 1) }));
  };
  const next = () => { setRes(null); setChosen([]); setN((x) => x + 1); setQ(mk()); };

  return (
    <div className="rounded-3xl border border-ridge bg-gradient-to-b from-dusk to-night p-5 sm:p-8">
      <p className="text-sm text-dune">{n + 1} / {TOTAL}</p>
      <p className="mt-4 text-center font-display text-3xl text-bone sm:text-4xl">{q.s.en}</p>
      <div className="mt-6 flex min-h-[72px] flex-wrap gap-2 rounded-2xl border border-dashed border-ridge p-3" aria-label="Your sentence">
        {chosen.map((i, k) => <button key={k} disabled={res !== null} onClick={() => setChosen((c) => c.filter((_, j) => j !== k))} className="min-h-[44px] rounded-xl border border-flame bg-flame/10 px-3 text-lg text-bone">{q.toks[i]}</button>)}
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {q.order.filter((i) => !chosen.includes(i)).map((i) => <button key={i} disabled={res !== null} onClick={() => setChosen((c) => [...c, i])} className="min-h-[44px] rounded-xl border border-ridge bg-dusk px-3 text-lg text-sand hover:border-flame">{q.toks[i]}</button>)}
      </div>
      <div className="mt-6 flex justify-center gap-3">
        {res === null ? <Big tone="main" disabled={chosen.length !== q.toks.length} onClick={check}>Check</Big> : <Big tone="main" onClick={next}>Next</Big>}
        {res === null && chosen.length > 0 && <Big onClick={() => setChosen([])}>Clear</Big>}
      </div>
      {res !== null && <p role="status" className={`mt-5 rounded-2xl border p-4 text-center text-lg ${res ? "border-emerald-400/50 text-emerald-100" : "border-red-400/50 text-red-100"}`}>{res ? "Right." : "Not quite."} <span className="font-display text-2xl text-bone">{q.s.fr}</span></p>}
    </div>
  );
}
