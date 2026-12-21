"use client";
import { useMemo, useState } from "react";
import { TENSES, VERBS, answers, check, pronoun, type Tense } from "@/lib/french/verbs";
import { pick, touch, unlocked, type Progress } from "@/lib/french/srs";
import { Big, Result } from "./shared";

/** Conjugation drill driven by the verb engine. Weak verbs come up more often. */
export default function Conjugate({ p, update, onBack }: { p: Progress; update: (f: (p: Progress) => Progress) => void; onBack: () => void }) {
  const lv = unlocked(p.xp);
  const tenses: Tense[] = lv.length === 1 ? ["présent"] : lv.length === 2 ? ["présent", "passé composé", "futur simple"] : TENSES;
  const pool = VERBS.filter((v) => lv.includes(v.level));
  const make = () => {
    const weighted = pool.flatMap((v) => { const s = p.verbs[v.inf]; const w = s ? 1 + Math.min(4, s.bad) : 1; return Array(w).fill(v); });
    return { v: pick(weighted), t: pick(tenses), n: Math.floor(Math.random() * 6) };
  };
  const [q, setQ] = useState(make);
  const [typed, setTyped] = useState("");
  const [res, setRes] = useState<null | { verdict: string; shown: string }>(null);
  const [count, setCount] = useState(0);
  const [ok, setOk] = useState(0);
  const TOTAL = 12;
  const acc = useMemo(() => answers(q.v, q.t, q.n), [q]);
  if (count >= TOTAL) return <Result title="Drill complete" lines={[`${ok} of ${TOTAL} correct`, "Weak verbs return more often."]} onAgain={() => { setCount(0); setOk(0); setQ(make()); }} onBack={onBack} />;

  const submit = () => {
    if (res) { setRes(null); setTyped(""); setCount((c) => c + 1); setQ(make()); return; }
    const verdict = check(typed, acc);
    const good = verdict !== "wrong";
    setRes({ verdict, shown: acc.join(" / ") });
    if (good) setOk((o) => o + 1);
    update((pp) => {
      const s = pp.verbs[q.v.inf] ?? { ok: 0, bad: 0 };
      const t = touch({ ...pp });
      return { ...t, xp: pp.xp + (good ? 12 : 1), verbs: { ...pp.verbs, [q.v.inf]: { ok: s.ok + (good ? 1 : 0), bad: s.bad + (good ? 0 : 1) } } };
    });
  };
  const pr = pronoun(q.v, q.t, q.n);

  return (
    <div className="rounded-3xl border border-ridge bg-gradient-to-b from-dusk to-night p-5 sm:p-8">
      <div className="flex justify-between text-sm text-dune"><span>{count + 1} / {TOTAL}</span><span>{q.t}</span></div>
      <p className="mt-8 text-center text-sm text-ash">{q.v.en}</p>
      <p className="text-center font-display text-5xl text-bone sm:text-6xl">{q.v.inf}</p>
      <form className="mt-8" onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <label className="flex items-center gap-3">
          <span className="w-20 shrink-0 text-right font-display text-3xl text-flame">{pr}</span>
          <input value={typed} onChange={(e) => setTyped(e.target.value)} disabled={!!res} autoFocus autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-label={`${pr} ${q.v.inf}, ${q.t}`} className="min-h-[52px] w-full rounded-2xl border border-ridge bg-night px-4 text-xl text-bone outline-none focus:border-flame" />
        </label>
        <div className="mt-4 flex justify-center"><Big tone="main" onClick={submit}>{res ? "Next" : "Check"}</Big></div>
      </form>
      {res && (
        <p role="status" className={`mt-5 rounded-2xl border p-4 text-center text-lg ${res.verdict === "wrong" ? "border-red-400/50 text-red-100" : "border-emerald-400/50 text-emerald-100"}`}>
          {res.verdict === "wrong" ? "Not quite: " : res.verdict === "accent" ? "Right. Mind the accents: " : "Right: "}<span className="font-display text-2xl text-bone">{pr} {res.shown}</span>
        </p>
      )}
      {q.v.aux === "être" && q.t === "passé composé" && <p className="mt-4 text-center text-xs text-ash">Verbs with être agree with the subject: allé, allée, allés, allées all count.</p>}
    </div>
  );
}
