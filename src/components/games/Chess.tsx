"use client";
import { Chess, type Square } from "chess.js";
import { useEffect, useRef, useState } from "react";
import Board, { type Mark } from "@/components/teach/Board";
import { explainIllegal } from "@/lib/chess/explain";
import { judgeMove, scoreMoves, type Judgement } from "@/lib/chess/engine";
import { addMistake, logActivity } from "@/lib/store/api";
import LevelPicker, { useTier } from "./LevelPicker";
import type { TierId } from "@/lib/levels/tiers";

/** d = plies the bot searches; spread = how many centipawns worse than its best move it may still pick (randomness). */
const LEVELS: Record<TierId, { d: number; spread: number; takeBack: boolean; coach: boolean }> = {
  pyon: { d: 1, spread: 300, takeBack: true, coach: true }, fremen: { d: 1, spread: 120, takeBack: true, coach: true },
  fedaykin: { d: 2, spread: 40, takeBack: true, coach: true }, sardaukar: { d: 3, spread: 10, takeBack: false, coach: true },
  kwisatz: { d: 3, spread: 0, takeBack: false, coach: false },
};
const btn = "min-h-11 rounded-full border px-4 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame";
const VERDICT: Record<string, string> = { inaccuracy: "Inaccuracy", mistake: "Mistake", blunder: "Blunder" };

/** Play White against a bot. Illegal taps are explained, and weak moves are flagged with a reason and saved as drills. */
export default function ChessGame() {
  const [fen, setFen] = useState(new Chess().fen());
  const [level, setLevel] = useTier("chess");
  const [note, setNote] = useState<{ tone: "info" | "bad" | "good"; text: string } | null>(null);
  const [targets, setTargets] = useState<Square[]>([]);
  const [marks, setMarks] = useState<Record<string, Mark>>({});
  const [last, setLast] = useState<{ from: string; to: string } | null>(null);
  const [thinking, setThinking] = useState(false);
  const [flagged, setFlagged] = useState(0);
  const [undo, setUndo] = useState<string | null>(null);
  const logged = useRef(false);
  const gen = useRef(0);
  const c = new Chess(fen);
  const over = c.isGameOver();

  useEffect(() => {
    if (over && !logged.current) { logged.current = true; void logActivity("game", "Chess vs the bot"); }
  }, [over]);

  const reset = () => { gen.current++; setThinking(false); setFen(new Chess().fen()); setNote(null); setTargets([]); setMarks({}); setLast(null); setFlagged(0); setUndo(null); logged.current = false; };

  const botMove = (from: string) => {
    setThinking(true);
    const my = gen.current;
    setTimeout(() => {
      if (my !== gen.current) return;
      const g = new Chess(from);
      if (g.isGameOver()) { setThinking(false); return; }
      const L = LEVELS[level];
      const scored = scoreMoves(from, L.d);
      const pool = scored.filter((s) => s.score >= scored[0].score - L.spread);
      const pick = pool[Math.floor(Math.random() * pool.length)].move;
      g.move(pick);
      setFen(g.fen()); setLast({ from: pick.from, to: pick.to }); setThinking(false);
    }, 60);
  };

  const attempt = (from: Square, to: Square, promotion?: "q" | "r" | "b" | "n") => {
    if (thinking || over) return;
    setTargets([]); setUndo(null);
    const why = explainIllegal(fen, from, to);
    if (why) {
      setMarks(from === to ? {} : { [to]: "bad" }); setTargets(why.legalTargets);
      setNote({ tone: "bad", text: why.reason + (why.legalTargets.length ? " The dots show where this piece can go." : "") });
      return;
    }
    const before = fen;
    const L = LEVELS[level];
    const j: Judgement | null = L.coach ? judgeMove(before, from, to, promotion) : null;
    const g = new Chess(before);
    const m = g.move({ from, to, promotion });
    setFen(g.fen()); setLast({ from, to }); setMarks({});
    if (j && j.verdict !== "good") {
      const good = scoreMoves(before, 3);
      const bests = good.filter((s) => s.score >= good[0].score - 30).map((s) => s.move.san).slice(0, 4);
      setNote({ tone: "bad", text: `${VERDICT[j.verdict]}: ${j.reason}${j.verdict === "inaccuracy" ? "" : ` A better move was ${j.best.san}.`}` });
      if (j.verdict !== "inaccuracy") {
        setFlagged((n) => n + 1); if (L.takeBack) setUndo(before);
        void addMistake(`pos:${before}:${from}${to}`, "positions", { fen: before, best: bests, reason: j.reason, played: m.san });
      }
    } else setNote(j ? { tone: "good", text: `${m.san}: a sound move.` } : null);
    if (!g.isGameOver()) botMove(g.fen());
  };

  const status = c.isCheckmate() ? (c.turn() === "w" ? "Checkmate. The bot wins." : "Checkmate. You win.") : c.isStalemate() ? "Stalemate: a draw." : c.isDraw() ? "A draw." : c.inCheck() ? "Check! Get out of it." : thinking ? "The bot is thinking…" : "Your move (White).";
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,34rem)_1fr]">
      <Board fen={fen} onAttempt={attempt} marks={marks} showTargets={targets} last={last} disabled={thinking || over} />
      <div className="space-y-4">
        <p className="text-2xl text-bone" aria-live="polite">{status}</p>
        <LevelPicker game="chess" value={level} onChange={setLevel} />
        <div className="flex flex-wrap gap-2">
          <button onClick={reset} className={`${btn} border-ridge bg-dusk text-sand hover:border-flame`}>New game</button>
        </div>
        <div className="min-h-[5rem]" aria-live="polite">
          {note && <p className={`rounded-xl border px-4 py-3 text-sm text-bone ${note.tone === "bad" ? "border-[#D9534F]/60 bg-[#D9534F]/10" : note.tone === "good" ? "border-[#5BB37A]/60 bg-[#5BB37A]/10" : "border-ridge bg-dusk"}`}>{note.text}</p>}
        </div>
        {undo && !thinking && !over && <button className={`${btn} border-ridge bg-dusk text-sand hover:border-flame`} onClick={() => { setFen(undo); setUndo(null); setNote({ tone: "info", text: "Take it back and try another move." }); setLast(null); }}>Take that move back</button>}
        <p className="text-sm text-dune">{flagged ? `${flagged} ${flagged === 1 ? "position" : "positions"} saved to your drills.` : "Mistakes and blunders are saved to your drills so you can practise the right move later."}</p>
        <p className="max-w-md font-mono text-xs text-ash">{c.history().slice(-14).join(" ")}</p>
      </div>
    </div>
  );
}
