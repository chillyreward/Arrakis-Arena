import { describe, it, expect } from "vitest";
import { judgeMove, scoreMoves } from "@/lib/chess/engine";

describe("blunder detection", () => {
  it("finds mate in one", () => { expect(scoreMoves("6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1", 2)[0].move.san).toBe("Ra8#"); });
  it("a hung queen is a blunder with a reason", () => {
    // White queen d1 steps next to a black pawn that defends nothing... use a clear hang: Qd1-d5 into a pawn.
    const j = judgeMove("4k3/8/2p5/8/8/8/8/3QK3 w - - 0 1", "d1", "d5")!;
    expect(j.verdict).toBe("blunder"); expect(j.reason).toMatch(/captured|win your/);
  });
  it("a sensible move is good", () => {
    const j = judgeMove("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", "e2", "e4")!;
    expect(j.verdict).toBe("good");
  });
  it("missing a free piece is flagged", () => {
    const j = judgeMove("4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1", "e1", "d1")!;
    expect(["mistake", "blunder", "inaccuracy"]).toContain(j.verdict);
  });
});
