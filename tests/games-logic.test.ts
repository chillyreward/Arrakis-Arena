import { describe, it, expect } from "vitest";
import { canMove, move, slideRow, spawn, empty, maxTile } from "@/lib/games/g2048";
import { goRules, botMove } from "@/lib/games/go";
import { rng } from "@/lib/lab/rng";

describe("2048 rules", () => {
  it("merges each tile once per move", () => {
    expect(slideRow([2, 2, 2, 2])).toEqual({ row: [4, 4, 0, 0], gain: 8 });
    expect(slideRow([2, 2, 4, 0])).toEqual({ row: [4, 4, 0, 0], gain: 4 });
    expect(slideRow([4, 0, 0, 4, 0])).toEqual({ row: [8, 0, 0, 0, 0], gain: 8 });
  });
  it("all four directions", () => {
    const b = [[2, 0, 0, 2], [0, 0, 0, 0], [0, 0, 0, 0], [2, 0, 0, 0]];
    expect(move(b, 0).b[0]).toEqual([4, 0, 0, 0]);
    expect(move(b, 2).b[0]).toEqual([0, 0, 0, 4]);
    expect(move(b, 1).b.map((r) => r[0])).toEqual([4, 0, 0, 0]);
    expect(move(b, 3).b.map((r) => r[0])).toEqual([0, 0, 0, 4]);
    expect(move([[2, 4], [8, 16]], 0).moved).toBe(false);
  });
  it("detects the end, works on 5 × 5, and spawns into empty cells", () => {
    expect(canMove([[2, 4], [4, 2]])).toBe(false); expect(canMove([[2, 2], [4, 8]])).toBe(true);
    let b = empty(5); const r = rng(7).next; for (let i = 0; i < 25; i++) b = spawn(b, r); expect(b.flat().every((v) => v === 2 || v === 4)).toBe(true);
    expect(maxTile([[2, 2048], [4, 8]])).toBe(2048);
  });
});

describe("Go rules on any size", () => {
  it("captures, forbids suicide, and enforces simple ko", () => {
    const R = goRules(9), N = 9, b = Array(81).fill(0);
    // white stone at (1,1) surrounded on three sides by black
    b[1 * N + 1] = -1; b[0 * N + 1] = 1; b[1 * N + 0] = 1; b[2 * N + 1] = 1;
    const r = R.play(b, 1 * N + 2, 1, null)!; expect(r.cap).toBe(1); expect(r.board[1 * N + 1]).toBe(0);
    // suicide: white into a point with no liberties that captures nothing
    expect(R.play(r.board, 1 * N + 1, -1, null)).toBeNull();
    // a ko shape: white recapture that recreates the previous board is refused
    const k = Array(81).fill(0); [[0, 1], [1, 0], [2, 1]].forEach(([y, x]) => (k[y * N + x] = 1)); [[0, 2], [1, 3], [2, 2], [1, 1]].forEach(([y, x]) => (k[y * N + x] = -1));
    const take = R.play(k, 1 * N + 2, 1, null)!; expect(take.cap).toBe(1);
    expect(R.play(take.board, 1 * N + 1, -1, k.join())).toBeNull();
  });
  it("scores an empty board as komi only, and has 9 star points on 13 and 19", () => {
    expect(goRules(9).score(Array(81).fill(0))).toEqual({ bl: 0, wh: 6.5 });
    expect(goRules(13).stars().length).toBe(9); expect(goRules(19).stars()).toContain(3 * 19 + 3);
  });
  it("the bot always plays a legal move and prefers a capture", () => {
    const R = goRules(9), N = 9, b = Array(81).fill(0);
    b[4 * N + 4] = 1; b[3 * N + 4] = -1; b[5 * N + 4] = -1; b[4 * N + 3] = -1; // black at centre in atari, capture at (4,5)
    const m = botMove(R, b, null, { noise: 0, careful: true })!; expect(m.i).toBe(4 * N + 5); expect(m.r.cap).toBe(1);
    const rand = botMove(R, Array(81).fill(0), null, { noise: 1, careful: false, random: true }, rng(2).next)!; expect(rand.r.board.filter((v) => v === -1).length).toBe(1);
  });
});
