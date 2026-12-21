"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Btn, Panel, Stat } from "./ui";
import LevelPicker, { useTier } from "./LevelPicker";
import { loadWords, type Trie } from "@/lib/games/words";
import { points, roll, solve, trace, neighbours, type Grid } from "@/lib/games/boggle";
import type { TierId } from "@/lib/levels/tiers";

const CFG: Record<TierId, { n: number; secs: number; min: number; reveal: boolean }> = {
  pyon: { n: 4, secs: 0, min: 3, reveal: true }, fremen: { n: 4, secs: 240, min: 3, reveal: true },
  fedaykin: { n: 4, secs: 180, min: 3, reveal: true }, sardaukar: { n: 5, secs: 180, min: 4, reveal: true },
  kwisatz: { n: 5, secs: 120, min: 4, reveal: false },
};

export default function Boggle() {
  const [tier, setTier] = useTier("boggle");
  const cfg = CFG[tier];
  const [dict, setDict] = useState<{ set: Set<string>; trie: Trie; common: Set<string> } | null>(null);
  const [err, setErr] = useState("");
  const [grid, setGrid] = useState<Grid>([]);
  const [all, setAll] = useState<Set<string>>(new Set());
  const [found, setFound] = useState<string[]>([]);
  const [path, setPath] = useState<number[]>([]);
  const [typed, setTyped] = useState("");
  const [msg, setMsg] = useState("");
  const [left, setLeft] = useState(0);
  const [done, setDone] = useState(false);
  const dragging = useRef(false);

  useEffect(() => { Promise.all([loadWords("full"), loadWords("common")]).then(([f, c]) => setDict({ ...f, common: c.set })).catch(() => setErr("Could not load the word list. Check your connection once; after that it works offline.")); }, []);
  const deal = useCallback(() => {
    if (!dict) return;
    // keep rolling until the board has a fair number of everyday words
    let g: Grid = [], s = new Set<string>();
    for (let i = 0; i < 40; i++) { g = roll(cfg.n, Math.random); s = solve(g, cfg.n, dict.trie, cfg.min); if ([...s].filter((w) => dict.common.has(w)).length >= (cfg.n === 4 ? 25 : 45)) break; }
    setGrid(g); setAll(s); setFound([]); setPath([]); setTyped(""); setMsg(""); setDone(false); setLeft(cfg.secs);
  }, [dict, cfg.n, cfg.min, cfg.secs]);
  useEffect(() => { deal(); }, [deal]);
  useEffect(() => {
    if (!cfg.secs || done || !grid.length) return;
    const t = setInterval(() => setLeft((x) => { if (x <= 1) { setDone(true); return 0; } return x - 1; }), 1000);
    return () => clearInterval(t);
  }, [cfg.secs, done, grid]);

  const submit = (w: string) => {
    w = w.toLowerCase().replace(/[^a-z]/g, "");
    setPath([]); setTyped("");
    if (done || !w) return;
    if (w.length < cfg.min) return setMsg(`Words need ${cfg.min} letters or more here.`);
    if (found.includes(w)) return setMsg(`${w.toUpperCase()} is already yours.`);
    if (!trace(grid, cfg.n, w)) return setMsg(`${w.toUpperCase()} cannot be traced on this board.`);
    if (!all.has(w)) return setMsg(`${w.toUpperCase()} is not in Arena's dictionary.`);
    setFound((f) => [w, ...f]); setMsg(`${w.toUpperCase()} +${points(w)}`);
  };
  const word = path.map((i) => grid[i]).join("");
  const enter = (i: number) => {
    if (!dragging.current || done) return;
    setPath((p) => {
      if (p.includes(i)) return p.length > 1 && p[p.length - 2] === i ? p.slice(0, -1) : p; // slide back to undo the last letter
      if (p.length && !neighbours(p[p.length - 1], cfg.n).includes(i)) return p;
      return [...p, i];
    });
  };
  const score = found.reduce((s, w) => s + points(w), 0);
  const possible = useMemo(() => [...all].reduce((s, w) => s + points(w), 0), [all]);
  const missed = useMemo(() => [...all].filter((w) => !found.includes(w)).sort((a, b) => b.length - a.length || a.localeCompare(b)), [all, found]);
  if (err) return <Panel><p className="text-sand">{err}</p></Panel>;
  if (!dict || !grid.length) return <Panel><p className="text-ash">Loading the dictionary…</p></Panel>;
  const cell = cfg.n === 4 ? "h-16 w-16 text-3xl sm:h-20 sm:w-20" : "h-14 w-14 text-2xl sm:h-16 sm:w-16";
  return (
    <Panel>
      <LevelPicker game="boggle" value={tier} onChange={setTier} />
      <div className="flex flex-wrap justify-center gap-3">
        <Stat k="Score" v={score} /><Stat k="Words" v={`${found.length}/${all.size}`} />
        {cfg.secs > 0 && <Stat k="Time" v={`${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`} />}
        <Btn onClick={deal}>New board</Btn>{!done && <Btn onClick={() => setDone(true)}>Finish</Btn>}
      </div>
      <p aria-live="polite" className="h-7 font-display text-xl tracking-widest text-flame">{word.toUpperCase() || msg}</p>
      <div className="grid touch-none select-none gap-2 rounded-2xl bg-ridge p-2" style={{ gridTemplateColumns: `repeat(${cfg.n}, minmax(0,1fr))` }}
        onPointerUp={() => { if (dragging.current) { dragging.current = false; submit(word); } }} onPointerLeave={() => { if (dragging.current) { dragging.current = false; submit(word); } }}>
        {grid.map((f, i) => (
          <button key={i} data-cell={i} aria-label={`Letter ${f.toUpperCase()}`}
            onPointerDown={(e) => { (e.target as HTMLElement).releasePointerCapture?.(e.pointerId); dragging.current = true; setPath([i]); }}
            onPointerEnter={() => enter(i)}
            onPointerMove={(e) => { if (e.pointerType !== "mouse") { const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null; const c = el?.closest("[data-cell]")?.getAttribute("data-cell"); if (c) enter(Number(c)); } }}
            className={`flex items-center justify-center rounded-xl font-display transition ${cell} ${path.includes(i) ? "bg-flame text-night" : "bg-dusk text-bone"}`}>
            {f === "qu" ? "Qu" : f.toUpperCase()}
          </button>
        ))}
      </div>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); submit(typed); }}>
        <label htmlFor="bog-type" className="sr-only">Type a word</label>
        <input id="bog-type" value={typed} onChange={(e) => setTyped(e.target.value)} disabled={done} autoComplete="off" placeholder="or type a word" className="h-11 w-48 rounded-lg border border-ridge bg-night px-3 text-bone" />
        <Btn onClick={() => submit(typed)}>Enter</Btn>
      </form>
      <p className="max-w-md text-center text-xs text-ash">Drag across touching letters (diagonals count), then let go. Each letter once per word. {cfg.min} letters or more. 3–4 letters score 1, 5 → 2, 6 → 3, 7 → 5, 8+ → 11.</p>
      {found.length > 0 && <ul className="flex max-w-xl flex-wrap justify-center gap-1.5">{found.map((w) => <li key={w} className="rounded-full bg-dusk px-3 py-1 font-mono text-sm text-sand">{w}</li>)}</ul>}
      {done && (
        <div className="max-w-xl text-center">
          <p className="font-display text-2xl text-flame">{score} of {possible} possible points. {found.length ? `Longest: ${[...found].sort((a, b) => b.length - a.length)[0].toUpperCase()}.` : ""}</p>
          {cfg.reveal ? <details className="mt-2 text-left"><summary className="cursor-pointer text-sm text-dune">Words you missed ({missed.length})</summary><p className="mt-2 font-mono text-xs leading-6 text-ash">{missed.join(" · ")}</p></details> : <p className="text-sm text-ash">Kwisatz Haderach hides the missed words. Find them yourself next time.</p>}
        </div>
      )}
    </Panel>
  );
}
