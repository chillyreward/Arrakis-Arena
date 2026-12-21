"use client";
import { useMemo, useState } from "react";
import { WORDS, label, type Word } from "@/lib/french/data";
import { answer, plan, shuffle, type Progress } from "@/lib/french/srs";
import { check } from "@/lib/french/verbs";
import { Big, Bar, Result } from "./shared";
import { frenchVoice } from "@/lib/french/speech";

const byId = new Map(WORDS.map((w) => [w.id, w]));
type Upd = (f: (p: Progress) => Progress) => void;

/** Daily duel: due cards first, then new words. Three wounds and the Harkonnen win the round. */
export default function Duel({ p, update, onBack }: { p: Progress; update: Upd; onBack: () => void }) {
  const [round, setRound] = useState(0);
  return <Run key={round} p={p} update={update} onBack={onBack} again={() => setRound((r) => r + 1)} />;
}

function Run({ p, update, onBack, again }: { p: Progress; update: Upd; onBack: () => void; again: () => void }) {
  const [queue, setQueue] = useState<string[]>(() => plan(p, 10));
  const [total] = useState(queue.length);
  const [i, setI] = useState(0);
  const [lives, setLives] = useState(3);
  const [right, setRight] = useState(0);
  const [state, setState] = useState<null | { ok: boolean; said: string }>(null);
  const [typed, setTyped] = useState("");
  const voice = useMemo(() => frenchVoice(), []);

  const w = byId.get(queue[i]);
  const options = useMemo(() => {
    if (!w) return [] as Word[];
    return shuffle([w, ...shuffle(WORDS.filter((x) => x.id !== w.id && x.kind === w.kind)).slice(0, 3)]);
  }, [w]);

  if (total === 0) return <Result title="Nothing due" lines={["Every card is resting in the sand. Come back tomorrow, or try another drill."]} onAgain={again} onBack={onBack} />;
  if (!w || lives <= 0) {
    return <Result title={lives > 0 ? "The duel is yours" : "Harkonnen take the round"} lines={[`${right} of ${total} answered well`, `${lives} ${lives === 1 ? "wound" : "wounds"} to spare`, "Missed cards come back sooner."]} onAgain={again} onBack={onBack} />;
  }

  const card = p.cards[w.id];
  const typedMode = !!card && card.n >= 2; // known words are recalled, not just recognised
  const grade = (ok: boolean, said: string) => {
    setState({ ok, said });
    update((pp) => answer(pp, w.id, ok));
    if (ok) setRight((r) => r + 1); else { setLives((l) => l - 1); setQueue((q) => [...q, w.id]); }
  };
  const next = () => { setState(null); setTyped(""); setI((n) => n + 1); };
  const submit = () => { if (state) return next(); const v = check(typed, [label(w), w.fr]); grade(v !== "wrong", typed); };
  const accentNote = typedMode && state?.ok && check(typed, [label(w), w.fr]) === "accent";

  return (
    <div className="rounded-3xl border border-ridge bg-gradient-to-b from-dusk to-night p-5 sm:p-8">
      <div className="flex items-center justify-between text-sm text-dune">
        <span>{Math.min(i + 1, queue.length)} / {queue.length}</span>
        <span aria-label={`${lives} wounds left`}>{"♥".repeat(lives)}<span className="opacity-30">{"♥".repeat(3 - lives)}</span></span>
      </div>
      <div className="mt-3"><Bar value={i} max={queue.length} label="Duel progress" /></div>

      {!typedMode ? (
        <>
          <p className="mt-8 text-center text-sm text-ash">What does this mean?</p>
          <div className="mt-2 flex items-center justify-center gap-3">
            <p className="font-display text-5xl text-bone sm:text-6xl">{label(w)}</p>
            {voice.ok && <button type="button" aria-label="Hear it" onClick={() => voice.say(w.fr)} className="h-11 w-11 rounded-full border border-ridge text-xl text-flame hover:border-flame">♪</button>}
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {options.map((o) => (
              <Big key={o.id} disabled={!!state} tone={state ? (o.id === w.id ? "good" : state.said === o.id ? "bad" : "plain") : "plain"} onClick={() => grade(o.id === w.id, o.id)}>{o.en}</Big>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="mt-8 text-center text-sm text-ash">Write it in French{w.kind === "n" ? " (with un or une)" : ""}</p>
          <p className="mt-2 text-center font-display text-5xl text-bone sm:text-6xl">{w.en}</p>
          <form className="mt-8 flex gap-3" onSubmit={(e) => { e.preventDefault(); submit(); }}>
            <input value={typed} onChange={(e) => setTyped(e.target.value)} disabled={!!state} autoFocus autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-label="Your answer" className="min-h-[52px] flex-1 rounded-2xl border border-ridge bg-night px-4 text-xl text-bone outline-none focus:border-flame" />
            <Big tone="main" onClick={submit}>{state ? "Next" : "Check"}</Big>
          </form>
        </>
      )}

      {state && (
        <div role="status" className={`mt-6 rounded-2xl border p-4 ${state.ok ? "border-emerald-400/50 text-emerald-100" : "border-red-400/50 text-red-100"}`}>
          <p className="text-lg">{state.ok ? "Right." : "Not this time."} <span className="font-display text-2xl text-bone">{label(w)}</span> <span className="text-dune">means {w.en}</span></p>
          {accentNote && <p className="mt-1 text-sm text-dune">Mind the accents: {label(w)}</p>}
          <div className="mt-3"><Big tone="main" onClick={next}>Continue</Big></div>
        </div>
      )}
    </div>
  );
}
