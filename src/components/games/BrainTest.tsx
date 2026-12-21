"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Btn, Panel, Stat } from "./ui";
import LevelPicker, { useTier } from "./LevelPicker";
import { RIDDLES, check } from "@/lib/games/riddles";
import { TIERS, type TierId } from "@/lib/levels/tiers";

const tierIdx = (t: TierId) => TIERS.findIndex((x) => x.id === t);
const BEST_KEY = "arena-brain-best";
const loadBest = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(BEST_KEY) ?? "{}"); } catch { return {}; } };
const saveBest = (k: string, v: number, lowerIsBetter = false) => { const b = loadBest(); if (b[k] === undefined || (lowerIsBetter ? v < b[k] : v > b[k])) { b[k] = v; try { localStorage.setItem(BEST_KEY, JSON.stringify(b)); } catch {} } return loadBest()[k]; };
const TESTS = [
  { id: "riddles", name: "Riddles", what: "Lateral thinking: question your first reading." },
  { id: "reaction", name: "Reaction", what: "Tap the moment the screen turns orange." },
  { id: "span", name: "Digit span", what: "Working memory: repeat a growing string of digits." },
  { id: "stroop", name: "Stroop", what: "Inhibition: name the ink colour, not the word." },
  { id: "maths", name: "Mental maths", what: "Speed with arithmetic for 60 seconds." },
  { id: "nback", name: "N-back", what: "Updating memory: does this letter match the one n steps back?" },
] as const;
type TestId = (typeof TESTS)[number]["id"];

export default function BrainTest() {
  const [tier, setTier] = useTier("brain-test");
  const [test, setTest] = useState<TestId>("riddles");
  const t = TESTS.find((x) => x.id === test)!;
  return (
    <Panel>
      <LevelPicker game="brain-test" value={tier} onChange={setTier} />
      <div className="flex flex-wrap justify-center gap-2" role="tablist" aria-label="Test">{TESTS.map((x) => <Btn key={x.id} active={x.id === test} onClick={() => setTest(x.id)}>{x.name}</Btn>)}</div>
      <p className="text-center text-sm text-dune">{t.what}</p>
      {test === "riddles" && <Riddles tier={tier} />}
      {test === "reaction" && <Reaction />}
      {test === "span" && <Span tier={tier} />}
      {test === "stroop" && <Stroop tier={tier} />}
      {test === "maths" && <Maths tier={tier} />}
      {test === "nback" && <NBack tier={tier} />}
    </Panel>
  );
}

function Riddles({ tier }: { tier: TierId }) {
  const lvl = tierIdx(tier);
  const pool = RIDDLES.filter((r) => r.tier <= lvl && r.tier >= Math.max(0, lvl - 1));
  const [i, setI] = useState(0); const [g, setG] = useState(""); const [h, setH] = useState(0); const [res, setRes] = useState<"" | "right" | "wrong" | "shown">(""); const [score, setScore] = useState(0);
  useEffect(() => { setI(Math.floor(Math.random() * pool.length)); setG(""); setH(0); setRes(""); }, [tier]); // eslint-disable-line react-hooks/exhaustive-deps
  const r = pool[i % pool.length];
  const maxHints = lvl >= 4 ? 0 : lvl >= 3 ? 1 : 2;
  const next = () => { setI((i + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length); setG(""); setH(0); setRes(""); };
  return (
    <div className="w-full max-w-xl space-y-4 text-center">
      <Stat k="Solved" v={score} />
      <p className="font-display text-2xl leading-snug text-bone">{r.q}</p>
      {h > 0 && <ul className="space-y-1 text-sm text-sand">{r.hints.slice(0, h).map((x) => <li key={x}>Hint: {x}</li>)}</ul>}
      {res === "" || res === "wrong" ? (
        <form className="flex flex-wrap justify-center gap-2" onSubmit={(e) => { e.preventDefault(); if (check(r, g)) { setRes("right"); setScore(score + 1); } else setRes("wrong"); }}>
          <label htmlFor="riddle-a" className="sr-only">Your answer</label>
          <input id="riddle-a" value={g} onChange={(e) => setG(e.target.value)} autoComplete="off" className="h-11 w-56 rounded-lg border border-ridge bg-night px-3 text-bone" placeholder="Your answer" />
          <Btn onClick={() => { if (check(r, g)) { setRes("right"); setScore(score + 1); } else setRes("wrong"); }}>Answer</Btn>
          {h < maxHints && <Btn onClick={() => setH(h + 1)}>Hint</Btn>}
          <Btn onClick={() => setRes("shown")}>Show</Btn>
        </form>
      ) : null}
      {res === "wrong" && <p className="text-sm text-[#ff8a80]">Not that. Reread every word.</p>}
      {(res === "right" || res === "shown") && <div className="space-y-2"><p className="font-display text-xl text-flame">{res === "right" ? "Correct." : `Answer: ${r.a[0]}.`}</p><p className="text-sm text-sand">{r.why}</p><Btn onClick={next}>Next riddle</Btn></div>}
    </div>
  );
}

function Reaction() {
  const [state, setState] = useState<"idle" | "wait" | "go" | "early" | "done">("idle");
  const [ms, setMs] = useState<number[]>([]); const t0 = useRef(0); const timer = useRef<ReturnType<typeof setTimeout>>();
  const [best, setBest] = useState<number | undefined>(); useEffect(() => setBest(loadBest().reaction), []);
  const start = () => { setState("wait"); timer.current = setTimeout(() => { t0.current = performance.now(); setState("go"); }, 1200 + Math.random() * 2500); };
  const tap = () => {
    if (state === "idle" || state === "done" || state === "early") return start();
    if (state === "wait") { clearTimeout(timer.current); setState("early"); return; }
    const d = Math.round(performance.now() - t0.current); const all = [...ms, d].slice(-5); setMs(all); setState("done");
    if (all.length === 5) setBest(saveBest("reaction", Math.round(all.reduce((a, b) => a + b) / 5), true));
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  const avg = ms.length ? Math.round(ms.reduce((a, b) => a + b) / ms.length) : 0;
  return (
    <div className="w-full max-w-xl space-y-3 text-center">
      <div className="flex justify-center gap-3"><Stat k="Last" v={ms.length ? `${ms[ms.length - 1]} ms` : "–"} /><Stat k="Average of last 5" v={avg ? `${avg} ms` : "–"} /><Stat k="Best 5-average" v={best ? `${best} ms` : "–"} /></div>
      <button onPointerDown={tap} className={`flex h-56 w-full items-center justify-center rounded-3xl font-display text-3xl ${state === "go" ? "bg-flame text-night" : state === "wait" ? "bg-[#3a2a18] text-sand" : "bg-dusk text-bone"}`}>
        {state === "idle" ? "Tap to start" : state === "wait" ? "Wait for orange…" : state === "go" ? "TAP!" : state === "early" ? "Too soon. Tap to retry." : `${ms[ms.length - 1]} ms. Tap again.`}
      </button>
      <p className="text-xs text-ash">Most people land between 200 and 300 ms on a phone; screens and touch add delay, so compare only with yourself.</p>
    </div>
  );
}

function Span({ tier }: { tier: TierId }) {
  const startLen = 3 + tierIdx(tier), backwards = tierIdx(tier) >= 3, showMs = 900 - tierIdx(tier) * 120;
  const [len, setLen] = useState(startLen); const [seq, setSeq] = useState(""); const [shown, setShown] = useState(-1); const [phase, setPhase] = useState<"ready" | "show" | "answer" | "over">("ready");
  const [g, setG] = useState(""); const [best, setBest] = useState<number | undefined>(); const [lives, setLives] = useState(2);
  useEffect(() => { setLen(startLen); setPhase("ready"); setLives(2); setBest(loadBest()[`span-${backwards ? "b" : "f"}`]); }, [startLen, backwards]);
  const run = (n: number) => { const s = Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join(""); setSeq(s); setG(""); setPhase("show"); setShown(0); };
  useEffect(() => { if (phase !== "show") return; if (shown >= seq.length) { setPhase("answer"); return; } const t = setTimeout(() => setShown(shown + 1), showMs); return () => clearTimeout(t); }, [phase, shown, seq, showMs]);
  const submit = () => {
    const want = backwards ? [...seq].reverse().join("") : seq;
    if (g.replace(/\D/g, "") === want) { setBest(saveBest(`span-${backwards ? "b" : "f"}`, len)); setLen(len + 1); run(len + 1); }
    else if (lives > 1) { setLives(lives - 1); run(len); } else setPhase("over");
  };
  return (
    <div className="w-full max-w-xl space-y-3 text-center">
      <div className="flex justify-center gap-3"><Stat k="Length" v={len} /><Stat k="Lives" v={lives} /><Stat k="Best" v={best ?? "–"} /></div>
      <div className="flex h-32 items-center justify-center rounded-3xl bg-dusk font-display text-7xl text-flame" aria-live="assertive">{phase === "show" && shown < seq.length ? <span key={shown}>{seq[shown]}</span> : phase === "answer" ? <span className="text-xl text-sand">Type them {backwards ? "in reverse order" : "in order"}</span> : ""}</div>
      {phase === "ready" && <Btn onClick={() => run(len)}>Start at {len} digits</Btn>}
      {phase === "answer" && <form className="flex justify-center gap-2" onSubmit={(e) => { e.preventDefault(); submit(); }}><label htmlFor="span-a" className="sr-only">Digits</label><input id="span-a" autoFocus inputMode="numeric" value={g} onChange={(e) => setG(e.target.value)} className="h-11 w-48 rounded-lg border border-ridge bg-night px-3 text-center font-mono text-xl text-bone" /><Btn onClick={submit}>Check</Btn></form>}
      {phase === "over" && <div><p className="font-display text-xl text-flame">Span: {len - 1} digits {backwards ? "backwards" : "forwards"}.</p><Btn onClick={() => { setLen(startLen); setLives(2); setPhase("ready"); }}>Again</Btn></div>}
      <p className="text-xs text-ash">Typical adult span is about 7 forwards and 5 backwards. Chunking (reading 4-1-7 as "four-seventeen") raises it.</p>
    </div>
  );
}

const COLS = [["red", "#e0503a"], ["green", "#4fb59a"], ["blue", "#6b93e8"], ["yellow", "#e6c84a"]] as const;
function Stroop({ tier }: { tier: TierId }) {
  const N = 20, congruentP = 0.5 - tierIdx(tier) * 0.1, limit = tierIdx(tier) >= 3 ? 1500 - tierIdx(tier) * 150 : 0;
  const [i, setI] = useState(-1); const [item, setItem] = useState({ word: 0, ink: 0 }); const [right, setRight] = useState(0); const [t0, setT0] = useState(0); const [time, setTime] = useState(0);
  const deal = useCallback(() => { const w = Math.floor(Math.random() * 4); const ink = Math.random() < congruentP ? w : (w + 1 + Math.floor(Math.random() * 3)) % 4; setItem({ word: w, ink }); }, [congruentP]);
  const answer = useCallback((k: number) => { if (i < 0 || i >= N) return; if (k === item.ink) setRight((r) => r + 1); if (i + 1 >= N) setTime(Date.now() - t0); setI(i + 1); deal(); }, [i, item.ink, deal, t0]);
  useEffect(() => { if (!limit || i < 0 || i >= N) return; const t = setTimeout(() => answer(-1), limit); return () => clearTimeout(t); }, [i, limit, answer]);
  return (
    <div className="w-full max-w-xl space-y-4 text-center">
      {i < 0 ? <Btn onClick={() => { setI(0); setRight(0); setT0(Date.now()); deal(); }}>Start 20 words</Btn> : i < N ? (
        <>
          <p className="text-sm text-ash">{i + 1} / {N}{limit ? ` · ${limit / 1000}s each` : ""}</p>
          <p className="font-display text-6xl" style={{ color: COLS[item.ink][1] }}>{COLS[item.word][0].toUpperCase()}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{COLS.map(([name, col], k) => <button key={name} onClick={() => answer(k)} className="min-h-12 rounded-xl border-2 bg-dusk font-display text-lg text-bone" style={{ borderColor: col }}>{name}</button>)}</div>
        </>
      ) : (
        <div><p className="font-display text-2xl text-flame">{right}/{N} correct in {(time / 1000).toFixed(1)} s.</p><Btn onClick={() => setI(-1)}>Again</Btn></div>
      )}
      <p className="text-xs text-ash">Press the button for the colour of the ink. Reading is automatic, so the word gets in the way: that delay is the Stroop effect.</p>
    </div>
  );
}

function Maths({ tier }: { tier: TierId }) {
  const L = tierIdx(tier);
  const make = useCallback(() => {
    const ops = L === 0 ? ["+", "-"] : L === 1 ? ["+", "-", "×"] : ["+", "-", "×", "÷"];
    const op = ops[Math.floor(Math.random() * ops.length)], big = [10, 20, 50, 100, 200][L], small = [5, 10, 12, 15, 25][L];
    let a = 1 + Math.floor(Math.random() * big), b = 1 + Math.floor(Math.random() * big);
    if (op === "×") { a = 2 + Math.floor(Math.random() * small); b = 2 + Math.floor(Math.random() * small); }
    if (op === "÷") { b = 2 + Math.floor(Math.random() * small); a = b * (1 + Math.floor(Math.random() * small)); }
    if (op === "-" && L < 2 && b > a) [a, b] = [b, a];
    const ans = op === "+" ? a + b : op === "-" ? a - b : op === "×" ? a * b : a / b;
    return { q: `${a} ${op} ${b}`, ans };
  }, [L]);
  const [q, setQ] = useState(() => ({ q: "", ans: 0 })); const [g, setG] = useState(""); const [left, setLeft] = useState(-1); const [score, setScore] = useState(0); const [best, setBest] = useState<number | undefined>();
  useEffect(() => { setBest(loadBest()[`maths-${tier}`]); setLeft(-1); }, [tier]);
  useEffect(() => { if (left <= 0) { if (left === 0) setBest(saveBest(`maths-${tier}`, score)); return; } const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t); }, [left]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="w-full max-w-xl space-y-3 text-center">
      <div className="flex justify-center gap-3"><Stat k="Score" v={score} /><Stat k="Time" v={left < 0 ? 60 : left} /><Stat k="Best" v={best ?? "–"} /></div>
      {left < 0 || left === 0 ? <Btn onClick={() => { setScore(0); setLeft(60); setQ(make()); setG(""); }}>{left === 0 ? `${score} answers. Again` : "Start 60 seconds"}</Btn> : (
        <form onSubmit={(e) => e.preventDefault()} className="space-y-3">
          <p className="font-display text-5xl text-bone">{q.q} =</p>
          <label htmlFor="maths-a" className="sr-only">Answer</label>
          <input id="maths-a" autoFocus inputMode="numeric" value={g} onChange={(e) => { const v = e.target.value; setG(v); if (Number(v) === q.ans && v.trim() !== "" && v !== "-") { setScore(score + 1); setQ(make()); setG(""); } }} className="h-14 w-40 rounded-lg border border-ridge bg-night text-center font-mono text-3xl text-bone" />
        </form>
      )}
      <p className="text-xs text-ash">The answer is taken the moment it is right; no Enter needed. Division always comes out whole.</p>
    </div>
  );
}

function NBack({ tier }: { tier: TierId }) {
  const n = [1, 2, 2, 3, 4][tierIdx(tier)], stepMs = [2500, 2500, 2200, 2000, 1800][tierIdx(tier)], LEN = 20 + n;
  const [seq, setSeq] = useState<string[]>([]); const [i, setI] = useState(-1); const [hits, setHits] = useState({ hit: 0, miss: 0, fa: 0 }); const pressed = useRef(false);
  const start = () => {
    const L = "BCDFGHJKLMNPQRST"; const s: string[] = [];
    for (let k = 0; k < LEN; k++) s.push(k >= n && Math.random() < 0.3 ? s[k - n] : L[Math.floor(Math.random() * L.length)]);
    setSeq(s); setHits({ hit: 0, miss: 0, fa: 0 }); pressed.current = false; setI(0);
  };
  useEffect(() => {
    if (i < 0 || i >= seq.length) return;
    const t = setTimeout(() => {
      const target = i >= n && seq[i] === seq[i - n];
      if (target && !pressed.current) setHits((h) => ({ ...h, miss: h.miss + 1 }));
      pressed.current = false; setI(i + 1);
    }, stepMs);
    return () => clearTimeout(t);
  }, [i, seq, n, stepMs]);
  const press = () => { if (i < 0 || i >= seq.length || pressed.current) return; pressed.current = true; const target = i >= n && seq[i] === seq[i - n]; setHits((h) => (target ? { ...h, hit: h.hit + 1 } : { ...h, fa: h.fa + 1 })); };
  useEffect(() => { const h = (e: KeyboardEvent) => { if (e.key === " ") { e.preventDefault(); press(); } }; window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h); });
  const running = i >= 0 && i < seq.length;
  return (
    <div className="w-full max-w-xl space-y-3 text-center">
      <p className="text-sm text-sand">Press <b>Match</b> (or Space) when the letter is the same as the one <b>{n}</b> step{n > 1 ? "s" : ""} back.</p>
      <div className="flex h-36 items-center justify-center rounded-3xl bg-dusk font-display text-8xl text-flame" aria-live="assertive">{running ? <span key={i}>{seq[i]}</span> : ""}</div>
      {running ? <button onClick={press} className="min-h-14 w-full rounded-2xl bg-flame font-display text-2xl text-night">Match</button> : <Btn onClick={start}>{i >= seq.length && seq.length ? "Again" : `Start ${n}-back`}</Btn>}
      {i >= seq.length && seq.length > 0 && <p className="font-display text-xl text-flame">Hits {hits.hit} · missed {hits.miss} · false alarms {hits.fa}</p>}
      <p className="text-xs text-ash">N-back trains holding and updating a short list in mind. Gains on the task itself are real; transfer to general intelligence is disputed in the research.</p>
    </div>
  );
}
