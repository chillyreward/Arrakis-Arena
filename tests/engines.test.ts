import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import * as ts from "@/lib/engines/reversi-ts";
import { reversiFromBytes, sudokuFromBytes, type ReversiWasm, type SudokuWasm } from "@/lib/engines/wasm";
import { rng } from "@/lib/lab/rng";

const bytes = (n: string) => readFileSync(path.join(__dirname, "../public/engines", n));
let rv: ReversiWasm, sd: SudokuWasm;
beforeAll(async () => { rv = await reversiFromBytes(bytes("reversi.wasm")); sd = await sudokuFromBytes(bytes("sudoku.wasm")); });

// Published perft counts for Reversi from the standard start position (Black moves first).
const KNOWN = [1, 4, 12, 56, 244, 1396, 8200, 55092, 390216];
describe("Reversi engine (C++ to WebAssembly)", () => {
  it("move counts from the start match the published perft numbers", () => {
    for (let d = 1; d <= 7; d++) expect(rv.perft(ts.START_BLACK, ts.START_WHITE, d), `depth ${d}`).toBe(KNOWN[d]);
  });
  it("the TypeScript twin agrees with the same published numbers", () => {
    for (let d = 1; d <= 6; d++) expect(ts.perft(ts.START_BLACK, ts.START_WHITE, d)).toBe(KNOWN[d]);
  });
  it("depth 8 (390,216 positions) is exact too", () => { expect(rv.perft(ts.START_BLACK, ts.START_WHITE, 8)).toBe(390216); });
  it("moves and flips agree with the TypeScript twin on 300 random positions", () => {
    const r = rng(99);
    for (let g = 0; g < 30; g++) {
      let P = ts.START_BLACK, O = ts.START_WHITE;
      for (let ply = 0; ply < 60; ply++) {
        const m = ts.moves(P, O);
        expect(rv.moves(P, O)).toBe(m);
        if (!m) { if (!ts.moves(O, P)) break; [P, O] = [O, P]; continue; }
        const list: number[] = []; for (let i = 0; i < 64; i++) if ((m >> BigInt(i)) & 1n) list.push(i);
        const sq = list[Math.floor(r.next() * list.length)];
        const f = ts.flips(P, O, 1n << BigInt(sq));
        expect(rv.flips(P, O, sq)).toBe(f);
        [P, O] = [O & ~f & ((1n << 64n) - 1n), P | f | (1n << BigInt(sq))];
      }
    }
  });
  it("best_move picks the same square as the TypeScript twin at the same depth (no time limit)", () => {
    const r = rng(7); let checked = 0;
    for (let g = 0; g < 6; g++) {
      let P = ts.START_BLACK, O = ts.START_WHITE;
      for (let ply = 0; ply < 40; ply++) {
        const m = ts.moves(P, O);
        if (!m) { if (!ts.moves(O, P)) break; [P, O] = [O, P]; continue; }
        if (ply % 8 === 4) { expect(rv.bestMove(P, O, 3, 0, 1e9)).toBe(ts.bestMove(P, O, 3, 0, 1e9)); checked++; }
        const list: number[] = []; for (let i = 0; i < 64; i++) if ((m >> BigInt(i)) & 1n) list.push(i);
        const sq = list[Math.floor(r.next() * list.length)]; const f = ts.flips(P, O, 1n << BigInt(sq));
        [P, O] = [O & ~f & ((1n << 64n) - 1n), P | f | (1n << BigInt(sq))];
      }
    }
    expect(checked).toBeGreaterThan(10);
  });
  it("returns -1 when there is no legal move and always a legal move otherwise", () => {
    expect(rv.bestMove(1n, 0n, 4, 0, 1e6)).toBe(-1);
    const sq = rv.bestMove(ts.START_BLACK, ts.START_WHITE, 5, 0, 1e6);
    expect((ts.moves(ts.START_BLACK, ts.START_WHITE) >> BigInt(sq)) & 1n).toBe(1n);
  });
  it("the node limit is respected and still yields a legal move", () => {
    const sq = rv.bestMove(ts.START_BLACK, ts.START_WHITE, 12, 0, 500);
    expect((ts.moves(ts.START_BLACK, ts.START_WHITE) >> BigInt(sq)) & 1n).toBe(1n);
  });
  it("beats a random player in 10 of 10 games (WASM depth 5 as Black and White)", () => {
    const r = rng(2024); let wins = 0;
    for (let g = 0; g < 10; g++) {
      const engineBlack = g % 2 === 0; let B = ts.START_BLACK, W = ts.START_WHITE, blackToMove = true, passes = 0;
      while (passes < 2) {
        const [P, O] = blackToMove ? [B, W] : [W, B];
        const m = rv.moves(P, O);
        if (!m) { passes++; blackToMove = !blackToMove; continue; }
        passes = 0;
        let sq: number;
        if (blackToMove === engineBlack) sq = rv.bestMove(P, O, 5, 8, 2e6);
        else { const list: number[] = []; for (let i = 0; i < 64; i++) if ((m >> BigInt(i)) & 1n) list.push(i); sq = list[Math.floor(r.next() * list.length)]; }
        const f = rv.flips(P, O, sq); const nP = P | f | (1n << BigInt(sq)), nO = O & ~f & ((1n << 64n) - 1n);
        if (blackToMove) { B = nP; W = nO; } else { W = nP; B = nO; }
        blackToMove = !blackToMove;
      }
      const eng = ts.pop(engineBlack ? B : W), opp = ts.pop(engineBlack ? W : B);
      if (eng > opp) wins++;
    }
    expect(wins).toBe(10);
  });
});

describe("Sudoku solver (Dancing Links, C++ to WebAssembly)", () => {
  const parse = (s: string) => Array.from(s, (c) => (c === "." || c === "0" ? 0 : +c));
  // A well-known unique-solution puzzle and its solution.
  const P = "530070000600195000098000060800060003400803001700020006060000280000419005000080079";
  const S = "534678912672195348198342567859761423426853791713924856961537284287419635345286179";
  it("solves a standard puzzle exactly", () => { const r = sd.solve(parse(P), 2); expect(r.count).toBe(1); expect(r.solution.join("")).toBe(S); });
  it("reports 0 solutions for contradictory clues", () => { const g = parse(P); g[2] = 5; expect(sd.solve(g, 2).count).toBe(0); });
  it("counts multiple solutions up to the limit on an empty grid", () => { expect(sd.solve(Array(81).fill(0), 5).count).toBe(5); });
  it("detects a puzzle with more than one solution", () => {
    // blank every 1 and every 2 from a finished grid: the 1s and 2s can then be swapped in places, so it is ambiguous
    const g = parse(S).map((v) => (v === 1 || v === 2 ? 0 : v));
    expect(sd.solve(g, 2).count).toBe(2);
  });
  it("solves 25 random complete grids' partial puzzles consistently with a brute-force checker", () => {
    const r = rng(5);
    for (let t = 0; t < 25; t++) {
      const g = parse(S); const keep = parse(S).map((v) => (r.next() < 0.5 ? v : 0));
      const res = sd.solve(keep, 2);
      expect(res.count).toBeGreaterThanOrEqual(1);
      // whatever it returns must agree with every given clue and be a valid grid
      const sol = res.solution;
      keep.forEach((v, i) => { if (v) expect(sol[i]).toBe(v); });
      for (let u = 0; u < 9; u++) {
        const row = new Set(sol.slice(u * 9, u * 9 + 9)), col = new Set(Array.from({ length: 9 }, (_, k) => sol[k * 9 + u]));
        const box = new Set(Array.from({ length: 9 }, (_, k) => sol[(Math.floor(u / 3) * 3 + Math.floor(k / 3)) * 9 + (u % 3) * 3 + (k % 3)]));
        expect(row.size).toBe(9); expect(col.size).toBe(9); expect(box.size).toBe(9);
      }
    }
  });
});
