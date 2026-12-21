import { Chess, type Square, type Color } from "chess.js";
import { PIECE_NAME } from "./engine";

const files = "abcdefgh";
const fileOf = (s: string) => files.indexOf(s[0]);
const rankOf = (s: string) => Number(s[1]);
const sq = (f: number, r: number) => (files[f] + r) as Square;
const opp = (c: Color): Color => (c === "w" ? "b" : "w");

export interface Why { reason: string; legalTargets: Square[]; kind: string }

/**
 * Explain, in one sentence, why `from` -> `to` is not a legal move. Returns null if the move is legal.
 * Rules are checked in this order: ownership, geometry, blocked path, special moves, king safety.
 */
export function explainIllegal(fen: string, from: Square, to: Square): Why | null {
  const c = new Chess(fen);
  const piece = c.get(from);
  const legal = c.moves({ square: from, verbose: true }).map((m) => m.to as Square);
  const w = (kind: string, reason: string): Why => ({ kind, reason, legalTargets: legal });
  if (!piece) return w("empty", `There is no piece on ${from}.`);
  if (piece.color !== c.turn()) return w("opponent", `That ${PIECE_NAME[piece.type]} belongs to your opponent. It is ${c.turn() === "w" ? "White" : "Black"}'s turn.`);
  if (from === to) return w("same", "Choose a different square to move to.");
  if (legal.includes(to)) return null;
  const target = c.get(to);
  const name = PIECE_NAME[piece.type];
  const dx = fileOf(to) - fileOf(from), dy = rankOf(to) - rankOf(from);
  const adx = Math.abs(dx), ady = Math.abs(dy);
  if (target && target.color === piece.color) return w("own", `You can't capture your own ${PIECE_NAME[target.type]} on ${to}.`);

  // 1. geometry
  const straight = dx === 0 || dy === 0, diag = adx === ady;
  let geometryOk = true, geometryMsg = "";
  switch (piece.type) {
    case "n": geometryOk = (adx === 1 && ady === 2) || (adx === 2 && ady === 1); geometryMsg = "A knight moves in an L: two squares one way and one square across."; break;
    case "b": geometryOk = diag; geometryMsg = "A bishop moves only along diagonals."; break;
    case "r": geometryOk = straight; geometryMsg = "A rook moves only in straight lines, along a file or a rank."; break;
    case "q": geometryOk = straight || diag; geometryMsg = "A queen moves in straight lines or diagonals, never in an L."; break;
    case "k": {
      const castleTry = ady === 0 && adx === 2 && from[0] === "e" && (from[1] === "1" || from[1] === "8");
      if (castleTry) return castlingWhy(c, from, to, legal);
      geometryOk = adx <= 1 && ady <= 1; geometryMsg = "A king moves one square at a time, in any direction."; break;
    }
    case "p": return pawnWhy(c, from, to, dx, dy, legal);
  }
  if (!geometryOk) return w("geometry", geometryMsg);

  // 2. blocked path (sliders)
  if (piece.type !== "n" && piece.type !== "k") {
    const sx = Math.sign(dx), sy = Math.sign(dy);
    let f = fileOf(from) + sx, r = rankOf(from) + sy;
    while (f !== fileOf(to) || r !== rankOf(to)) {
      const s = sq(f, r), p = c.get(s);
      if (p) return w("blocked", `The ${name} can't jump over the ${p.color === piece.color ? "friendly" : "enemy"} ${PIECE_NAME[p.type]} on ${s}.`);
      f += sx; r += sy;
    }
  }

  // 3. king safety
  return kingSafetyWhy(c, from, to, legal);
}

function kingSafetyWhy(c: Chess, from: Square, to: Square, legal: Square[]): Why {
  const me = c.turn();
  const piece = c.get(from)!;
  const kingSq = (): Square | null => { for (const r of c.board()) for (const p of r) if (p && p.type === "k" && p.color === me) return p.square; return null; };
  const wasInCheck = c.inCheck();
  const t = new Chess(c.fen());
  t.remove(from); t.put({ type: piece.type, color: piece.color }, to);
  const ks = piece.type === "k" ? to : kingSq();
  const stillAttacked = ks ? t.isAttacked(ks, opp(me)) : false;
  const w = (kind: string, reason: string): Why => ({ kind, reason, legalTargets: legal });
  if (piece.type === "k") return w("kingAttacked", `${to} is attacked by the enemy, so your king can't go there. A king may never move into check.`);
  if (wasInCheck && stillAttacked) return w("stillInCheck", "Your king is in check. This move doesn't get it out: move the king, capture the attacker, or block.");
  if (!wasInCheck && stillAttacked) return w("pinned", `That ${PIECE_NAME[piece.type]} is pinned: moving it would expose your king to check.`);
  return w("other", "That move isn't legal in this position.");
}

function pawnWhy(c: Chess, from: Square, to: Square, dx: number, dy: number, legal: Square[]): Why {
  const me = c.get(from)!.color;
  const dir = me === "w" ? 1 : -1;
  const startRank = me === "w" ? 2 : 7;
  const w = (kind: string, reason: string): Why => ({ kind, reason, legalTargets: legal });
  const target = c.get(to);
  if (dy * dir < 0) return w("backward", "Pawns never move backwards.");
  if (dy === 0) return w("sideways", "Pawns move forward, not sideways.");
  if (dx === 0) {
    if (target) return w("pawnBlocked", `The pawn can't capture straight ahead: ${to} is occupied. Pawns capture diagonally.`);
    if (Math.abs(dy) === 1) return kingSafetyWhy(c, from, to, legal);
    if (Math.abs(dy) === 2) {
      if (rankOf(from) !== startRank) return w("pawnFar", "A pawn may move two squares only from its starting rank.");
      const mid = sq(fileOf(from), rankOf(from) + dir);
      if (c.get(mid)) return w("pawnBlocked", `The pawn is blocked by the piece on ${mid}.`);
      return kingSafetyWhy(c, from, to, legal);
    }
    return w("pawnFar", "A pawn moves one square forward, or two from its starting rank.");
  }
  if (Math.abs(dx) === 1 && dy === dir) {
    if (!target) return w("pawnDiag", "A pawn moves diagonally only to capture. There is nothing to capture on " + to + ".");
    return kingSafetyWhy(c, from, to, legal);
  }
  return w("geometry", "A pawn moves straight ahead, and captures one square diagonally forward.");
}

function castlingWhy(c: Chess, from: Square, to: Square, legal: Square[]): Why {
  const me = c.turn(), rank = me === "w" ? "1" : "8";
  const king = to[0] === "g";
  const rights = c.getCastlingRights(me);
  const w = (kind: string, reason: string): Why => ({ kind, reason, legalTargets: legal });
  if (from !== (`e${rank}` as Square)) return w("castle", "Castling needs the king on its starting square.");
  if (!(king ? rights.k : rights.q)) return w("castle", "You can't castle on this side any more: the king or that rook has already moved.");
  const between = king ? ["f", "g"] : ["b", "c", "d"];
  for (const f of between) { const s = (f + rank) as Square; if (c.get(s)) return w("castle", `You can't castle: the ${PIECE_NAME[c.get(s)!.type]} on ${s} is in the way.`); }
  if (c.inCheck()) return w("castle", "You can't castle out of check.");
  const path = king ? ["f", "g"] : ["d", "c"];
  for (const f of path) { const s = (f + rank) as Square; if (c.isAttacked(s, opp(me))) return w("castle", `You can't castle: the king would pass through or land on ${s}, which is attacked.`); }
  return w("castle", "You can't castle here.");
}
