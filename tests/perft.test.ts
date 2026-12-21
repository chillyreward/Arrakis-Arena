import { describe, it, expect } from "vitest";
import { Chess } from "chess.js";

function perft(c: Chess, d: number): number {
  if (d === 0) return 1;
  let n = 0;
  for (const m of c.moves({ verbose: true })) { c.move(m); n += perft(c, d - 1); c.undo(); }
  return n;
}
// Reference counts from the chess programming wiki (perft results).
const CASES: [string, string, number[]][] = [
  ["start", "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", [20, 400, 8902]],
  ["kiwipete", "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1", [48, 2039]],
  ["endgame", "8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1", [14, 191, 2812]],
  ["position4", "r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1", [6, 264]],
];
describe("move generator (perft)", () => {
  for (const [name, fen, counts] of CASES) {
    it(name, () => { counts.forEach((exp, i) => expect(perft(new Chess(fen), i + 1)).toBe(exp)); });
  }
});
