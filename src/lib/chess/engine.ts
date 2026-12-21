import { Chess, type Move } from "chess.js";

const V: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
export const PIECE_NAME: Record<string, string> = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };

/** Material balance from White's point of view, in centipawns. */
export function material(c: Chess): number {
  let s = 0;
  for (const r of c.board()) for (const p of r) if (p) s += (p.color === "w" ? 1 : -1) * V[p.type];
  return s;
}
const MATE = 100000;

function quiesce(c: Chess, alpha: number, beta: number, depth: number): number {
  const stand = (c.turn() === "w" ? 1 : -1) * material(c);
  if (depth === 0) return stand;
  if (stand >= beta) return stand;
  if (stand > alpha) alpha = stand;
  const caps = c.moves({ verbose: true }).filter((m) => m.captured).sort((a, b) => V[b.captured!] - V[a.captured!]);
  for (const m of caps) {
    c.move(m);
    const v = c.isCheckmate() ? MATE : -quiesce(c, -beta, -alpha, depth - 1);
    c.undo();
    if (v >= beta) return v;
    if (v > alpha) alpha = v;
  }
  return alpha;
}

/** Negamax with alpha-beta. Score is from the side to move. */
export function negamax(c: Chess, depth: number, alpha = -Infinity, beta = Infinity, ply = 0): number {
  if (c.isCheckmate()) return -MATE + ply;
  if (c.isDraw()) return 0;
  if (depth === 0) return quiesce(c, alpha, beta, 4);
  const ms = c.moves({ verbose: true }).sort((a, b) => (b.captured ? V[b.captured] : 0) - (a.captured ? V[a.captured] : 0));
  let best = -Infinity;
  for (const m of ms) {
    c.move(m);
    const v = -negamax(c, depth - 1, -beta, -alpha, ply + 1);
    c.undo();
    if (v > best) best = v;
    if (v > alpha) alpha = v;
    if (alpha >= beta) break;
  }
  return best;
}

export interface Scored { move: Move; score: number }
/** Score every legal move for the side to move (higher is better for that side). */
export function scoreMoves(fen: string, depth = 2): Scored[] {
  const c = new Chess(fen);
  const out: Scored[] = [];
  for (const m of c.moves({ verbose: true })) {
    c.move(m);
    out.push({ move: m, score: -negamax(c, depth - 1) });
    c.undo();
  }
  return out.sort((a, b) => b.score - a.score);
}

export type Verdict = "good" | "inaccuracy" | "mistake" | "blunder";
export interface Judgement { verdict: Verdict; loss: number; best: Move; bestScore: number; playedScore: number; reason: string }

const sqName = (m: Move) => m.to;

/** Judge a move already chosen in `fen`. Searches 3 plies deep with capture extension: enough to see hung pieces and one-move mates. */
export function judgeMove(fen: string, from: string, to: string, promotion?: string, depth = 3): Judgement | null {
  const scored = scoreMoves(fen, depth);
  if (!scored.length) return null;
  const played = scored.find((s) => s.move.from === from && s.move.to === to && (promotion ? s.move.promotion === promotion : true));
  if (!played) return null;
  const best = scored[0];
  const loss = best.score - played.score;
  const verdict: Verdict = loss < 60 ? "good" : loss < 150 ? "inaccuracy" : loss < 300 ? "mistake" : "blunder";
  return { verdict, loss, best: best.move, bestScore: best.score, playedScore: played.score, reason: verdict === "good" ? "" : explainLoss(fen, played.move, best.move) };
}

/** A short reason in plain words: what the opponent gets, or what you missed. */
export function explainLoss(fen: string, played: Move, best: Move): string {
  const c = new Chess(fen);
  c.move(played);
  if (c.isGameOver() === false) {
    // the opponent's strongest reply, found by searching from their side
    const replies = scoreMoves(c.fen(), 2);
    const r = replies[0];
    if (r) {
      c.move(r.move);
      if (c.isCheckmate()) return `That allows checkmate: ${r.move.san}.`;
      if (r.move.captured) {
        const hung = PIECE_NAME[r.move.captured];
        const was = PIECE_NAME[played.piece];
        const movedPiece = r.move.to === played.to;
        return movedPiece
          ? `Your ${was} on ${played.to} can simply be captured by ${r.move.san}.`
          : `It lets the opponent win your ${hung} on ${sqName(r.move)} with ${r.move.san}.`;
      }
    }
  }
  const b = new Chess(fen);
  b.move(best);
  if (b.isCheckmate()) return `You missed checkmate in one: ${best.san}.`;
  if (best.captured) return `You missed ${best.san}, which wins a ${PIECE_NAME[best.captured]}.`;
  if (best.san.includes("+")) return `${best.san} was stronger: it gives check and keeps the initiative.`;
  return `${best.san} was a better idea here.`;
}
