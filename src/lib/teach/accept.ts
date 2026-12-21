import { Chess, type Move } from "chess.js";
import type { Accept } from "./types";

/** Does this legal move satisfy the step's goal? `before` is the position the move was played from. */
export function accepts(a: Accept, m: Move, after: Chess): boolean {
  switch (a.type) {
    case "to": return a.squares.includes(m.to) && (!a.from || a.from === m.from);
    case "san": return a.moves.includes(m.san);
    case "mate": return after.isCheckmate();
    case "check": return after.inCheck();
    case "capture": return !!m.captured && (!a.square || a.square === m.to) && !m.flags.includes("e");
    case "castle": return m.isKingsideCastle() || m.isQueensideCastle();
    case "enpassant": return m.isEnPassant();
    case "promote": return !!m.promotion;
    case "any": return true;
    case "tryIllegal": return false;
  }
}

/** All legal moves from a position that meet the goal. Used for hints and for tests. */
export function winningMoves(fen: string, a: Accept): Move[] {
  const c = new Chess(fen);
  const out: Move[] = [];
  for (const m of c.moves({ verbose: true })) { c.move(m); if (accepts(a, m, c)) out.push(m); c.undo(); }
  return out;
}
