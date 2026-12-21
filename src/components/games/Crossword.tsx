"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Btn, Panel, Stat } from "./ui";
import LevelPicker, { useTier } from "./LevelPicker";
import { build, type Cross, type Entry } from "@/lib/games/crossword";
import { CLUES } from "@/lib/games/clues";
import type { TierId } from "@/lib/levels/tiers";

const CFG: Record<TierId, { size: number; words: number; check: boolean; reveal: boolean }> = {
  pyon: { size: 9, words: 6, check: true, reveal: true }, fremen: { size: 11, words: 9, check: true, reveal: true },
  fedaykin: { size: 13, words: 12, check: true, reveal: true }, sardaukar: { size: 13, words: 16, check: true, reveal: false },
  kwisatz: { size: 15, words: 20, check: false, reveal: false },
};

export default function Crossword() {
  const [tier, setTier] = useTier("crossword");
  const cfg = CFG[tier];
  const [cw, setCw] = useState<Cross | null>(null);
  const [fill, setFill] = useState<string[][]>([]);
  const [cur, setCur] = useState<{ r: number; c: number; across: boolean }>({ r: 0, c: 0, across: true });
  const [checked, setChecked] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const fresh = useCallback(() => {
    const x = build(CLUES, cfg.size, cfg.words, Math.random); setCw(x); setFill(x.grid.map((r) => r.map(() => ""))); setChecked(false);
    const e = x.entries[0]; setCur({ r: e.r, c: e.c, across: e.across });
  }, [cfg.size, cfg.words]);
  useEffect(() => { fresh(); }, [fresh]);
  if (!cw) return <Panel><p className="text-ash">Building a grid…</p></Panel>;
  const n = cw.size;
  const has = (r: number, c: number) => r >= 0 && c >= 0 && r < n && c < n && !!cw.grid[r][c];
  const entryAt = (r: number, c: number, across: boolean): Entry | undefined => cw.entries.find((e) => e.across === across && (across ? e.r === r && c >= e.c && c < e.c + e.word.length : e.c === c && r >= e.r && r < e.r + e.word.length));
  const active = entryAt(cur.r, cur.c, cur.across) ?? entryAt(cur.r, cur.c, !cur.across);
  const inActive = (r: number, c: number) => !!active && (active.across ? r === active.r && c >= active.c && c < active.c + active.word.length : c === active.c && r >= active.r && r < active.r + active.word.length);
  const focus = (r: number, c: number) => refs.current[r * n + c]?.focus();
  const move = (r: number, c: number, dir: 1 | -1, across: boolean) => { const nr = r + (across ? 0 : dir), nc = c + (across ? dir : 0); if (has(nr, nc)) { setCur({ r: nr, c: nc, across }); focus(nr, nc); } };
  const type = (r: number, c: number, v: string) => {
    const ch = v.slice(-1).toLowerCase().replace(/[^a-z]/g, "");
    setFill((f) => f.map((row, i) => row.map((x, j) => (i === r && j === c ? ch : x))));
    if (ch) { const across = active ? active.across : cur.across; move(r, c, 1, across); }
  };
  const solved = cw.grid.every((row, r) => row.every((g, c) => !g || fill[r]?.[c] === g));
  const wrongCount = cw.grid.flat().filter((g, i) => g && fill[Math.floor(i / n)]?.[i % n] && fill[Math.floor(i / n)][i % n] !== g).length;
  const filled = cw.grid.flat().filter((g, i) => g && fill[Math.floor(i / n)]?.[i % n]).length, total = cw.grid.flat().filter(Boolean).length;
  const numAt = (r: number, c: number) => cw.entries.find((e) => e.r === r && e.c === c)?.num;
  const list = (across: boolean) => cw.entries.filter((e) => e.across === across);
  return (
    <Panel>
      <LevelPicker game="crossword" value={tier} onChange={setTier} />
      <div className="flex flex-wrap justify-center gap-3">
        <Stat k="Filled" v={`${filled}/${total}`} />{checked && <Stat k="Wrong" v={wrongCount} />}
        <Btn onClick={fresh}>New grid</Btn>{cfg.check && <Btn onClick={() => setChecked(!checked)}>{checked ? "Hide check" : "Check"}</Btn>}
        {cfg.reveal && active && <Btn onClick={() => setFill((f) => f.map((row, r) => row.map((x, c) => (inActive(r, c) ? cw.grid[r][c]! : x))))}>Reveal word</Btn>}
      </div>
      {active && <p className="max-w-xl text-center font-display text-lg text-bone"><span className="text-flame">{active.num} {active.across ? "across" : "down"}</span> · {active.clue} ({active.word.length})</p>}
      <div className="grid gap-px rounded bg-ridge p-px" style={{ gridTemplateColumns: `repeat(${n}, minmax(0,1fr))`, width: `min(100%, ${n * 40}px)` }}>
        {cw.grid.flatMap((row, r) => row.map((g, c) => g ? (
          <div key={`${r}-${c}`} className="relative aspect-square">
            {numAt(r, c) && <span className="pointer-events-none absolute left-0.5 top-0 text-[8px] text-ash sm:text-[10px]">{numAt(r, c)}</span>}
            <input ref={(el) => { refs.current[r * n + c] = el; }} value={fill[r]?.[c]?.toUpperCase() ?? ""} aria-label={`Row ${r + 1} column ${c + 1}`} autoCapitalize="characters" autoComplete="off" inputMode="text"
              onFocus={() => { if (cur.r !== r || cur.c !== c) setCur({ r, c, across: entryAt(r, c, cur.across) ? cur.across : !cur.across }); }}
              onClick={() => { if (cur.r === r && cur.c === c && entryAt(r, c, !cur.across)) setCur({ r, c, across: !cur.across }); }}
              onChange={(e) => type(r, c, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !fill[r][c]) { e.preventDefault(); move(r, c, -1, active?.across ?? cur.across); }
                const k: Record<string, [number, boolean]> = { ArrowRight: [1, true], ArrowLeft: [-1, true], ArrowDown: [1, false], ArrowUp: [-1, false] };
                if (e.key in k) { e.preventDefault(); move(r, c, k[e.key][0] as 1 | -1, k[e.key][1]); }
              }}
              className={`h-full w-full text-center font-display text-sm uppercase caret-transparent outline-none sm:text-xl ${cur.r === r && cur.c === c ? "bg-flame text-night" : inActive(r, c) ? "bg-[#4a3320] text-bone" : "bg-[#f1e6cf] text-night"} ${checked && fill[r][c] && fill[r][c] !== g ? "!text-[#c0392b] line-through" : ""}`} />
          </div>
        ) : <div key={`${r}-${c}`} className="aspect-square bg-night" />))}
      </div>
      {solved && <p className="font-display text-2xl text-flame">Grid complete.</p>}
      <div className="grid w-full max-w-3xl gap-6 sm:grid-cols-2">
        {[true, false].map((across) => (
          <div key={String(across)}><h3 className="mb-1 text-sm uppercase tracking-widest text-dune">{across ? "Across" : "Down"}</h3>
            <ol className="space-y-1 text-sm">{list(across).map((e) => (
              <li key={e.num + String(across)}><button onClick={() => { setCur({ r: e.r, c: e.c, across }); focus(e.r, e.c); }} className={`min-h-11 text-left ${active === e ? "text-flame" : "text-sand hover:text-bone"}`}><span className="mr-2 font-mono text-ash">{e.num}</span>{e.clue} ({e.word.length})</button></li>
            ))}</ol>
          </div>
        ))}
      </div>
      <p className="max-w-md text-center text-xs text-ash">Tap a square and type. Tap it again to switch between across and down. Arrow keys move. Clues are written for Arena: computing, maths, the desert, Kenya and plain English.</p>
    </Panel>
  );
}
