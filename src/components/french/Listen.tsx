"use client";
import { useMemo, useState } from "react";
import { SENTENCES, WORDS, label } from "@/lib/french/data";
import { answer, pick, touch, unlocked, type Progress } from "@/lib/french/srs";
import { check } from "@/lib/french/verbs";
import { frenchVoice } from "@/lib/french/speech";
import { Big, Result } from "./shared";

/** Dictation. The Voice speaks; you write. No French voice on the device? The text appears so the drill still works. */
export default function Listen({ p, update, onBack }: { p: Progress; update: (f: (p: Progress) => Progress) => void; onBack: () => void }) {
  const lv = unlocked(p.xp);
  const voice = useMemo(() => frenchVoice(), []);
  const mk = () => (Math.random() < 0.4 ? { kind: "word" as const, ...(() => { const w = pick(WORDS.filter((x) => lv.includes(x.level))); return { fr: label(w), en: w.en, id: w.id }; })() } : { kind: "sentence" as const, ...(() => { const s = pick(SENTENCES.filter((x) => lv.includes(x.level))); return { fr: s.fr, en: s.en, id: "" }; })() });
  const [q, setQ] = useState(mk);
  const [typed, setTyped] = useState("");
  const [res, setRes] = useState<null | "right" | "accent" | "wrong">(null);
  const [n, setN] = useState(0);
  const [ok, setOk] = useState(0);
  const [slow, setSlow] = useState(false);
  const TOTAL = 8;
  const clean = (s: string) => s.replace(/[.,!?;:]/g, "").replace(/\s+/g, " ").trim();

  if (n >= TOTAL) return <Result title="Dictation done" lines={[`${ok} of ${TOTAL} written correctly`]} onAgain={() => { setN(0); setOk(0); setQ(mk()); }} onBack={onBack} />;
  const play = () => voice.say(q.fr, slow ? 0.6 : 0.9);
  const submit = () => {
    if (res) { setRes(null); setTyped(""); setN((x) => x + 1); setQ(mk()); return; }
    const v = check(clean(typed), [clean(q.fr)]);
    setRes(v);
    const good = v !== "wrong"; if (good) setOk((o) => o + 1);
    update((pp) => q.id ? answer(pp, q.id, good, 8) : { ...touch({ ...pp }), xp: pp.xp + (good ? 10 : 1) });
  };
  const hasVoice = voice.ok;

  return (
    <div className="rounded-3xl border border-ridge bg-gradient-to-b from-dusk to-night p-5 text-center sm:p-8">
      <p className="text-sm text-dune">{n + 1} / {TOTAL} · {q.kind === "word" ? "a word" : "a sentence"}</p>
      <p className="mt-3 text-sm text-ash">The Voice speaks. Write what you hear.</p>
      <div className="mt-6 flex items-center justify-center gap-3">
        <button onClick={play} aria-label="Play the audio" className="h-20 w-20 rounded-full border border-flame bg-flame/10 text-3xl text-flame hover:bg-flame hover:text-night">♪</button>
        <label className="flex items-center gap-2 text-sm text-dune"><input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} className="h-5 w-5 accent-orange-500" />Slow</label>
      </div>
      {!hasVoice && <p className="mt-4 rounded-xl border border-ridge p-3 text-sm text-dune">No French voice on this device, so here is the text to copy by ear: <span className="text-bone">{q.fr}</span></p>}
      <form className="mt-6" onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <input value={typed} onChange={(e) => setTyped(e.target.value)} disabled={!!res} autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-label="What you heard" className="min-h-[52px] w-full rounded-2xl border border-ridge bg-night px-4 text-xl text-bone outline-none focus:border-flame" />
        <div className="mt-4"><Big tone="main" onClick={submit}>{res ? "Next" : "Check"}</Big></div>
      </form>
      {res && <p role="status" className={`mt-5 rounded-2xl border p-4 text-lg ${res === "wrong" ? "border-red-400/50 text-red-100" : "border-emerald-400/50 text-emerald-100"}`}>{res === "wrong" ? "Not quite: " : res === "accent" ? "Right. Mind the accents: " : "Right: "}<span className="font-display text-2xl text-bone">{q.fr}</span><span className="block text-sm text-dune">{q.en}</span></p>}
    </div>
  );
}
