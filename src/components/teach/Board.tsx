"use client";
import { Chess, type Square } from "chess.js";
import { useEffect, useMemo, useState } from "react";

const GL: Record<string, string> = { p: "♟", n: "♞", b: "♝", r: "♜", q: "♛", k: "♚" };
const FILES = "abcdefgh";
export type Mark = "ok" | "bad" | "hint" | "focus";

export interface BoardProps {
  fen: string;
  flip?: boolean;
  /** Called with a legal-or-not attempt. The board never moves pieces itself; the parent decides. */
  onAttempt?: (from: Square, to: Square, promotion?: "q" | "r" | "b" | "n") => void;
  /** Called on any tap, for "tap the square" exercises. */
  onTap?: (sq: Square) => void;
  marks?: Record<string, Mark>;
  /** Extra dots shown after a rejected move, so the learner sees the legal options. */
  showTargets?: Square[];
  disabled?: boolean;
  /** Last move to outline. */
  last?: { from: string; to: string } | null;
  readOnly?: boolean;
}

const markCls: Record<Mark, string> = {
  ok: "ring-4 ring-inset ring-[#5BB37A]",
  bad: "ring-4 ring-inset ring-[#D9534F]",
  hint: "ring-4 ring-inset ring-fremen",
  focus: "ring-4 ring-inset ring-flame",
};

export default function Board({ fen, flip, onAttempt, onTap, marks = {}, showTargets, disabled, last, readOnly }: BoardProps) {
  const game = useMemo(() => new Chess(fen), [fen]);
  const [sel, setSel] = useState<Square | null>(null);
  const [promo, setPromo] = useState<{ from: Square; to: Square } | null>(null);
  useEffect(() => { setSel(null); setPromo(null); }, [fen]);

  const turn = game.turn();
  const legal = sel ? game.moves({ square: sel, verbose: true }).map((m) => m.to as string) : [];
  const dots = new Set<string>([...legal, ...(showTargets ?? [])]);
  const board = game.board();
  const rows = flip ? [...board].reverse().map((r) => [...r].reverse()) : board;

  const isPromotion = (from: Square, to: Square) => {
    const p = game.get(from);
    return !!p && p.type === "p" && (to[1] === "8" || to[1] === "1") && game.moves({ square: from, verbose: true }).some((m) => m.to === to);
  };
  const tap = (sq: Square) => {
    if (disabled || readOnly) return;
    onTap?.(sq);
    const p = game.get(sq);
    if (sel && sel !== sq) {
      if (p && p.color === turn) { setSel(sq); return; }
      if (isPromotion(sel, sq)) { setPromo({ from: sel, to: sq }); return; }
      onAttempt?.(sel, sq);
      return;
    }
    if (sel === sq) { setSel(null); return; }
    if (p && p.color === turn) { setSel(sq); return; }
    // tapped an empty or enemy square with nothing selected
    if (p) onAttempt?.(sq, sq); // explains "that is the opponent's piece"
  };

  return (
    <div className="w-full max-w-[34rem]">
      <div className="relative grid grid-cols-8 overflow-hidden rounded-lg border-2 border-dune/70 shadow-[0_8px_40px_rgba(0,0,0,.5)]" role="grid" aria-label="Chess board">
        {rows.map((row, r) => row.map((p, f) => {
          const file = flip ? 7 - f : f, rank = flip ? r + 1 : 8 - r;
          const sq = (FILES[file] + rank) as Square;
          const dark = (file + rank) % 2 === 1;
          const m = marks[sq];
          const isLast = last && (last.from === sq || last.to === sq);
          return (
            <button key={sq} onClick={() => tap(sq)} aria-label={`${sq}${p ? " " + (p.color === "w" ? "white " : "black ") + p.type : ""}`} aria-selected={sel === sq}
              className={`relative flex aspect-square items-center justify-center text-[clamp(1.6rem,8.5vw,3.2rem)] leading-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-flame ${dark ? "bg-[#8a5a2b]" : "bg-[#e6cfa3]"} ${sel === sq ? "!bg-flame/90" : ""} ${isLast ? "after:absolute after:inset-0 after:bg-flame/25" : ""} ${m ? markCls[m] : ""}`}>
              {r === rows.length - 1 && <span className={`pointer-events-none absolute bottom-[1px] right-1 text-[11px] font-semibold leading-none ${dark ? "text-[#e6cfa3]" : "text-[#8a5a2b]"}`}>{FILES[file]}</span>}
              {f === 0 && <span className={`pointer-events-none absolute left-1 top-[1px] text-[11px] font-semibold leading-none ${dark ? "text-[#e6cfa3]" : "text-[#8a5a2b]"}`}>{rank}</span>}
              {p && <span className={`relative z-[1] ${p.color === "w" ? "text-[#fffaf0] [text-shadow:0_0_2px_#000,0_1px_2px_#000]" : "text-night"}`} aria-hidden="true">{GL[p.type]}</span>}
              {dots.has(sq) && <span className={`absolute z-[2] rounded-full bg-fremen/80 ${p ? "h-[86%] w-[86%] border-4 border-fremen/80 bg-transparent" : "h-[30%] w-[30%]"}`} aria-hidden="true" />}
            </button>
          );
        }))}
      </div>
      {promo && (
        <div role="dialog" aria-label="Choose a promotion piece" className="mt-3 flex items-center justify-center gap-2">
          <span className="text-sm text-dune">Promote to:</span>
          {(["q", "r", "b", "n"] as const).map((k) => (
            <button key={k} onClick={() => { onAttempt?.(promo.from, promo.to, k); setPromo(null); }} className="h-12 min-w-12 rounded-lg border border-ridge bg-dusk text-3xl text-bone hover:border-flame" aria-label={{ q: "Queen", r: "Rook", b: "Bishop", n: "Knight" }[k]}>{GL[k]}</button>
          ))}
        </div>
      )}
    </div>
  );
}
