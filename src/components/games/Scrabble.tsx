"use client";
import { useCallback, useEffect, useState } from "react";
import { Btn, Panel, Stat } from "./ui";
import LevelPicker, { useTier } from "./LevelPicker";
import { loadWords, type Trie } from "@/lib/games/words";
import { N, VALUE, applyMove, emptyBoard, evaluate, generate, leaveValue, newBag, premium, rackAfter, type Board, type Move, type Place } from "@/lib/games/scrabble";
import type { TierId } from "@/lib/levels/tiers";

/** How the computer chooses: which slice of its legal moves (sorted worst to best) it picks from, and whether it weighs its leave. */
const BOT: Record<TierId, { lo: number; hi: number; leave: boolean; hints: number }> = {
  pyon: { lo: 0.1, hi: 0.45, leave: false, hints: 99 }, fremen: { lo: 0.4, hi: 0.75, leave: false, hints: 5 },
  fedaykin: { lo: 0.75, hi: 0.95, leave: false, hints: 3 }, sardaukar: { lo: 1, hi: 1, leave: false, hints: 1 }, kwisatz: { lo: 1, hi: 1, leave: true, hints: 0 },
};
const PREM: Record<string, string> = { TW: "bg-[#9b2f22] text-bone", DW: "bg-[#b86a4a] text-night", TL: "bg-[#2f5aa8] text-bone", DL: "bg-[#6f8fc8] text-night" };
const LABEL: Record<string, string> = { TW: "3W", DW: "2W", TL: "3L", DL: "2L" };
interface S { board: Board; bag: string[]; me: string[]; bot: string[]; my: number; their: number; turn: "me" | "bot"; passes: number; over: boolean; log: string[]; hints: number }
const draw = (bag: string[], rack: string[]) => { const b = [...bag], r = [...rack]; while (r.length < 7 && b.length) r.push(b.pop()!); return { bag: b, rack: r }; };

export default function Scrabble() {
  const [tier, setTier] = useTier("scrabble");
  const bot = BOT[tier];
  const [dict, setDict] = useState<{ set: Set<string>; trie: Trie } | null>(null);
  const [err, setErr] = useState("");
  const [s, setS] = useState<S | null>(null);
  const [pending, setPending] = useState<(Place & { from: number })[]>([]);
  const [pick, setPick] = useState<number | null>(null);
  const [blankAt, setBlankAt] = useState<{ r: number; c: number; from: number } | null>(null);
  const [msg, setMsg] = useState("");
  const [swap, setSwap] = useState<number[] | null>(null);

  useEffect(() => { loadWords("full").then(setDict).catch(() => setErr("Could not load the word list. Check your connection once; after that it works offline.")); }, []);
  const fresh = useCallback(() => {
    const bag0 = newBag(Math.random); const a = draw(bag0, []); const b = draw(a.bag, []);
    setS({ board: emptyBoard(), bag: b.bag, me: a.rack, bot: b.rack, my: 0, their: 0, turn: "me", passes: 0, over: false, log: [], hints: BOT[tier].hints });
    setPending([]); setPick(null); setMsg("Your move. The first word must cover the centre star."); setSwap(null);
  }, [tier]);
  useEffect(() => { fresh(); }, [fresh]);

  const finish = (x: S, wentOut: "me" | "bot" | null): S => {
    const mine = x.me.reduce((t, l) => t + VALUE[l], 0), theirs = x.bot.reduce((t, l) => t + VALUE[l], 0);
    let my = x.my - mine, their = x.their - theirs;
    if (wentOut === "me") my += theirs; if (wentOut === "bot") their += mine;
    return { ...x, my, their, over: true, log: [`Game over. Tiles left: you ${mine}, Arena ${theirs}.`, ...x.log] };
  };
  const choose = (moves: Move[], rack: string[]): Move | null => {
    if (!moves.length) return null;
    const keyed = moves.map((m) => ({ m, k: m.score + (bot.leave ? leaveValue(rackAfter(rack, m.places)) : 0) })).sort((a, b) => a.k - b.k);
    const lo = Math.floor(bot.lo * (keyed.length - 1)), hi = Math.floor(bot.hi * (keyed.length - 1));
    return keyed[lo + Math.floor(Math.random() * (hi - lo + 1))].m;
  };
  // the computer's turn
  useEffect(() => {
    if (!s || s.turn !== "bot" || s.over || !dict) return;
    const t = setTimeout(() => {
      const m = choose(generate(s.board, s.bot, dict.trie, dict.set), s.bot);
      let x: S;
      if (!m) {
        x = { ...s, turn: "me", passes: s.passes + 1, log: ["Arena passed.", ...s.log] };
        if (s.bag.length >= 7) { const keep = [...s.bot]; const bag = [...s.bag, ...keep]; for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } const d = draw(bag, []); x = { ...x, bag: d.bag, bot: d.rack, log: ["Arena exchanged its tiles.", ...s.log] }; }
      } else {
        const d = draw(s.bag, rackAfter(s.bot, m.places));
        x = { ...s, board: applyMove(s.board, m.places), bag: d.bag, bot: d.rack, their: s.their + m.score, turn: "me", passes: 0, log: [`Arena: ${m.words.map((w) => w.word.toUpperCase()).join(", ")} for ${m.score}${m.places.length === 7 ? " (bingo)" : ""}.`, ...s.log] };
        if (!d.rack.length) x = finish(x, "bot");
      }
      if (!x.over && x.passes >= 6) x = finish(x, null);
      setS(x);
    }, 450);
    return () => clearTimeout(t);
  }, [s, dict]); // eslint-disable-line react-hooks/exhaustive-deps

  if (err) return <Panel><p className="text-sand">{err}</p></Panel>;
  if (!dict || !s) return <Panel><p className="text-ash">Loading the dictionary…</p></Panel>;
  const used = new Set(pending.map((p) => p.from));
  const at = (r: number, c: number) => pending.find((p) => p.r === r && p.c === c);
  const place = (r: number, c: number) => {
    if (s.turn !== "me" || s.over) return;
    const p = at(r, c);
    if (p) { setPending(pending.filter((x) => x !== p)); return; }
    if (pick === null || s.board[r][c]) return;
    const l = s.me[pick];
    if (l === "?") { setBlankAt({ r, c, from: pick }); return; }
    setPending([...pending, { r, c, ch: l, blank: false, from: pick }]); setPick(null);
  };
  const play = () => {
    const res = evaluate(s.board, pending, dict.set);
    if (!res.ok) { setMsg(res.error); return; }
    const rack = s.me.filter((_, i) => !used.has(i)); const d = draw(s.bag, rack);
    let x: S = { ...s, board: applyMove(s.board, pending), bag: d.bag, me: d.rack, my: s.my + res.score, turn: "bot", passes: 0, log: [`You: ${res.words.map((w) => `${w.word.toUpperCase()} ${w.score}`).join(", ")}${res.bingo ? ", bingo +50" : ""}.`, ...s.log] };
    if (!d.rack.length) x = finish(x, "me");
    setS(x); setPending([]); setMsg(`+${res.score}`);
  };
  const preview = pending.length ? evaluate(s.board, pending, dict.set) : null;
  const hint = () => {
    if (!s.hints) return;
    const all = generate(s.board, s.me, dict.trie, dict.set).sort((a, b) => b.score - a.score);
    if (!all.length) { setMsg("No word fits. Exchange or pass."); return; }
    const m = all[0]; setS({ ...s, hints: s.hints - 1 });
    const r = [...s.me].map((l, i) => ({ l, i })); const placed: (Place & { from: number })[] = [];
    for (const p of m.places) { const k = r.findIndex((x) => x.l === (p.blank ? "?" : p.ch)); placed.push({ ...p, from: r[k].i }); r.splice(k, 1); }
    setPending(placed); setMsg(`Best move: ${m.words[0].word.toUpperCase()} for ${m.score}. Press Play or recall it.`);
  };
  return (
    <Panel>
      <LevelPicker game="scrabble" value={tier} onChange={setTier} />
      <div className="flex flex-wrap justify-center gap-3"><Stat k="You" v={s.my} /><Stat k="Arena" v={s.their} /><Stat k="Bag" v={s.bag.length} /><Btn onClick={fresh}>New game</Btn></div>
      <div className="w-full max-w-[640px] overflow-x-auto">
        <div className="grid min-w-[330px] gap-px rounded-lg bg-ridge p-px" style={{ gridTemplateColumns: `repeat(${N}, minmax(0,1fr))` }}>
          {s.board.flatMap((row, r) => row.map((cell, c) => {
            const p = at(r, c), pm = premium(r, c), tile = cell ?? p;
            return (
              <button key={`${r}-${c}`} onClick={() => place(r, c)} aria-label={tile ? `${tile.ch.toUpperCase()} at row ${r + 1}, column ${c + 1}` : `Empty ${pm ?? ""} square, row ${r + 1}, column ${c + 1}`}
                className={`relative flex aspect-square items-center justify-center text-[9px] font-semibold sm:text-xs ${tile ? (p ? "bg-flame text-night ring-2 ring-bone" : "bg-[#e6cfa3] text-night") : pm ? PREM[pm] : r === 7 && c === 7 ? "bg-[#b86a4a]" : "bg-dusk text-ash"}`}>
                {tile ? <><span className={`font-display text-sm sm:text-xl ${tile.blank ? "italic opacity-70" : ""}`}>{tile.ch.toUpperCase()}</span><span className="absolute bottom-0 right-0.5 text-[7px] sm:text-[9px]">{tile.blank ? "" : VALUE[tile.ch]}</span></> : r === 7 && c === 7 ? "★" : pm ? LABEL[pm] : ""}
              </button>
            );
          }))}
        </div>
      </div>
      <p aria-live="polite" className="min-h-6 text-center text-sm text-sand">{s.over ? `Final: you ${s.my}, Arena ${s.their}. ${s.my > s.their ? "You win." : s.my < s.their ? "Arena wins." : "A draw."}` : s.turn === "bot" ? "Arena is thinking…" : preview?.ok ? `${preview.words.map((w) => w.word.toUpperCase()).join(", ")} would score ${preview.score}.` : msg}</p>
      <div className="flex gap-1.5" role="group" aria-label="Your rack">
        {s.me.map((l, i) => (
          <button key={i} disabled={used.has(i) || s.over} onClick={() => (swap ? setSwap(swap.includes(i) ? swap.filter((x) => x !== i) : [...swap, i]) : setPick(pick === i ? null : i))}
            aria-label={`Tile ${l === "?" ? "blank" : l.toUpperCase()}`} aria-pressed={pick === i || !!swap?.includes(i)}
            className={`relative flex h-12 w-11 items-center justify-center rounded-lg font-display text-2xl transition sm:h-14 sm:w-12 ${used.has(i) ? "opacity-25" : pick === i || swap?.includes(i) ? "-translate-y-1.5 bg-flame text-night" : "bg-[#e6cfa3] text-night"}`}>
            {l === "?" ? "" : l.toUpperCase()}<span className="absolute bottom-0.5 right-1 text-[10px]">{VALUE[l] || ""}</span>
          </button>
        ))}
      </div>
      {blankAt && (
        <div className="flex max-w-md flex-wrap justify-center gap-1" role="group" aria-label="Choose the blank's letter">
          {"abcdefghijklmnopqrstuvwxyz".split("").map((l) => <button key={l} onClick={() => { setPending([...pending, { r: blankAt.r, c: blankAt.c, ch: l, blank: true, from: blankAt.from }]); setBlankAt(null); setPick(null); }} className="h-11 w-11 rounded-lg bg-dusk font-display text-bone hover:bg-flame hover:text-night">{l.toUpperCase()}</button>)}
        </div>
      )}
      {!s.over && s.turn === "me" && (swap ? (
        <div className="flex flex-wrap justify-center gap-2">
          <Btn onClick={() => { if (!swap.length || s.bag.length < 7) { setMsg(s.bag.length < 7 ? "Exchanges need 7 tiles in the bag." : "Pick tiles to exchange."); return; } const out = swap.map((i) => s.me[i]); const keep = s.me.filter((_, i) => !swap.includes(i)); const d = draw(s.bag, keep); const bag = [...d.bag, ...out]; for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } setS({ ...s, bag, me: d.rack, turn: "bot", passes: s.passes + 1, log: [`You exchanged ${out.length}.`, ...s.log] }); setSwap(null); }}>Exchange {swap.length}</Btn>
          <Btn onClick={() => setSwap(null)}>Cancel</Btn>
        </div>
      ) : (
        <div className="flex flex-wrap justify-center gap-2">
          <Btn active onClick={play}>Play</Btn><Btn onClick={() => { setPending([]); setPick(null); }}>Recall</Btn>
          <Btn onClick={() => { setPending([]); setS({ ...s, me: [...s.me].sort(() => Math.random() - 0.5) }); }}>Shuffle</Btn>
          <Btn onClick={() => { setPending([]); setSwap([]); }}>Exchange</Btn>
          <Btn onClick={() => { const x = { ...s, turn: "bot" as const, passes: s.passes + 1, log: ["You passed.", ...s.log] }; setS(x.passes >= 6 ? finish(x, null) : x); setPending([]); }}>Pass</Btn>
          {s.hints > 0 && <Btn onClick={hint}>Hint ({s.hints > 50 ? "∞" : s.hints})</Btn>}
        </div>
      ))}
      <p className="max-w-lg text-center text-xs text-ash">Tap a tile, then a square. Tap a placed tile to take it back. 2L/3L multiply a letter, 2W/3W the whole word, only on the turn you cover them. All seven tiles in one move: +50. The dictionary is SCOWL (about 63,000 words), so some tournament-only words are missing.</p>
      {s.log.length > 0 && <ol className="w-full max-w-lg space-y-1 text-sm text-sand">{s.log.slice(0, 8).map((l, i) => <li key={i} className={i ? "text-ash" : ""}>{l}</li>)}</ol>}
    </Panel>
  );
}
