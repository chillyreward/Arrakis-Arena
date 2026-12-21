"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Btn, Panel, Stat } from "./ui";
import * as eng from "@/lib/engines/reversi-ts";
import LevelPicker, { useTier } from "./LevelPicker";
import type { TierId } from "@/lib/levels/tiers";

const MASK = (1n << 64n) - 1n;
const bit = (sq: number) => 1n << BigInt(sq);
const has = (b: bigint, sq: number) => ((b >> BigInt(sq)) & 1n) === 1n;
const LEVELS: Record<TierId, { depth: number; exact: number; limit: number; hints: boolean }> = {
  pyon: { depth: 1, exact: 0, limit: 5000, hints: true }, fremen: { depth: 2, exact: 0, limit: 20000, hints: true },
  fedaykin: { depth: 4, exact: 8, limit: 200000, hints: true }, sardaukar: { depth: 7, exact: 12, limit: 2_000_000, hints: false },
  kwisatz: { depth: 10, exact: 16, limit: 12_000_000, hints: false },
};

interface S { you: bigint; bot: bigint; turn: "you" | "bot"; last: number; over: boolean }
const fresh = (): S => ({ you: eng.START_BLACK, bot: eng.START_WHITE, turn: "you", last: -1, over: false });
const play = (s: S, who: "you" | "bot", sq: number): S => {
  const [P, O] = who === "you" ? [s.you, s.bot] : [s.bot, s.you];
  const f = eng.flips(P, O, bit(sq));
  const nP = P | f | bit(sq), nO = O & ~f & MASK;
  return who === "you" ? { ...s, you: nP, bot: nO, last: sq } : { ...s, bot: nP, you: nO, last: sq };
};

export default function Reversi() {
  const [s, setS] = useState<S>(fresh);
  const [level, setLevel] = useTier("reversi");
  const [engine, setEngine] = useState<"loading" | "wasm" | "ts">("loading");
  const [hint, setHint] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const worker = useRef<Worker | null>(null);
  const pending = useRef(new Map<number, (sq: number | null) => void>());
  const seq = useRef(0);

  useEffect(() => {
    let w: Worker | null = null;
    try {
      w = new Worker("/engines/reversi.worker.js");
      w.onmessage = (e) => {
        const m = e.data;
        if (m.type === "ready") { setEngine("wasm"); worker.current = w; }
        else if (m.type === "failed" && m.id === undefined) { setEngine("ts"); worker.current = null; }
        else if (m.id !== undefined) { pending.current.get(m.id)?.(m.type === "move" ? m.sq : null); pending.current.delete(m.id); }
      };
      w.onerror = () => { setEngine("ts"); worker.current = null; };
    } catch { setEngine("ts"); }
    return () => { w?.terminate(); worker.current = null; };
  }, []);

  const ask = useCallback((P: bigint, O: bigint, lv: TierId): Promise<number> => {
    const L = LEVELS[lv];
    if (worker.current) {
      const id = ++seq.current;
      return new Promise((res) => {
        pending.current.set(id, (sq) => res(sq === null ? eng.bestMove(P, O, Math.min(L.depth, 4), 0, 400000) : sq));
        worker.current!.postMessage({ id, plo: Number(P & 0xffffffffn), phi: Number(P >> 32n), olo: Number(O & 0xffffffffn), ohi: Number(O >> 32n), depth: L.depth, exact: L.exact, limit: L.limit });
      });
    }
    return new Promise((res) => setTimeout(() => res(eng.bestMove(P, O, Math.min(L.depth, 4), 8, 150000)), 30));
  }, []);

  const mine = eng.moves(s.you, s.bot), theirs = eng.moves(s.bot, s.you);
  const cnt = (b: bigint) => eng.pop(b);

  // pass handling and game end
  useEffect(() => {
    if (s.over) return;
    if (s.turn === "you" && !mine) { if (!theirs) setS((x) => ({ ...x, over: true })); else { setNote("You have no move. The bot plays again."); setS((x) => ({ ...x, turn: "bot" })); } }
    if (s.turn === "bot" && !theirs) { if (!mine) setS((x) => ({ ...x, over: true })); else { setNote("The bot has no move. Your turn again."); setS((x) => ({ ...x, turn: "you" })); } }
  }, [s, mine, theirs]);

  // bot thinks
  useEffect(() => {
    if (s.over || s.turn !== "bot" || !theirs || engine === "loading") return;
    let cancelled = false;
    ask(s.bot, s.you, level).then((sq) => { if (cancelled || sq < 0) return; setS((x) => (x.turn === "bot" ? { ...play(x, "bot", sq), turn: "you" } : x)); });
    return () => { cancelled = true; };
  }, [s.turn, s.bot, s.you, s.over, theirs, engine, level, ask]);

  const click = (sq: number) => { if (s.over || s.turn !== "you" || !has(mine, sq)) return; setHint(null); setNote(""); setS((x) => ({ ...play(x, "you", sq), turn: "bot" })); };
  const getHint = async () => { if (LEVELS[level].hints && s.turn === "you" && mine) setHint(await ask(s.you, s.bot, "fedaykin")); };
  const y = cnt(s.you), b = cnt(s.bot);
  const status = s.over ? (y > b ? "You win. The Houses submit." : y < b ? "The bot wins. Corners, always corners." : "A draw.") : s.turn === "you" ? (note || "Your move. Orange dots are legal.") : engine === "loading" ? "Waking the engine…" : "The bot is thinking…";
  return (
    <Panel>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Stat k="You (dark)" v={y} /><Stat k="Bot (light)" v={b} />
        <Btn onClick={() => { setS(fresh()); setHint(null); setNote(""); }}>Restart</Btn>
        {LEVELS[level].hints && <Btn onClick={getHint} active={hint !== null}>Hint</Btn>}
      </div>
      <LevelPicker game="reversi" value={level} onChange={(t) => { setLevel(t); setHint(null); }} />
      <div className="grid grid-cols-8 gap-[2px] rounded-xl bg-ridge p-1" role="grid" aria-label="Reversi board">
        {Array.from({ length: 64 }, (_, sq) => {
          const isYou = has(s.you, sq), isBot = has(s.bot, sq), legal = s.turn === "you" && !s.over && has(mine, sq);
          return <button key={sq} role="gridcell" aria-label={`${"abcdefgh"[sq % 8]}${Math.floor(sq / 8) + 1}${isYou ? " you" : isBot ? " bot" : legal ? " legal" : ""}`} onClick={() => click(sq)} className={`relative flex h-9 w-9 items-center justify-center bg-[#2c4a2a] sm:h-11 sm:w-11 ${s.last === sq ? "ring-2 ring-inset ring-flame" : ""}`}>
            {(isYou || isBot) ? <span className={`h-[78%] w-[78%] rounded-full shadow ${isYou ? "bg-night ring-1 ring-ash" : "bg-bone"}`} /> : legal ? <span className={`rounded-full ${hint === sq ? "h-4 w-4 bg-sand" : "h-2 w-2 bg-flame/70"}`} /> : null}
          </button>;
        })}
      </div>
      <p aria-live="polite" className="text-sm text-sand">{status}</p>
      <p className="text-xs text-ash">Opponent: {engine === "wasm" ? "C++ engine running as WebAssembly in a worker" : engine === "ts" ? "TypeScript fallback (shallower)" : "starting…"} · looks {LEVELS[level].depth} {LEVELS[level].depth === 1 ? "move" : "moves"} ahead</p>
    </Panel>
  );
}
