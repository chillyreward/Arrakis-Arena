import { describe, it, expect } from "vitest";
import { clues, solveLine, deduce, generate } from "@/lib/games/nonogram";
import { layout, deal, freeTiles, matches, solvable, reshuffle, isFree, aliveSet } from "@/lib/games/mahjong";
import { rng } from "@/lib/lab/rng";

describe("nonograms", () => {
  it("reads clues", () => { expect(clues([1, 1, 0, 1, 0, 0, 1, 1, 1])).toEqual([2, 1, 3]); expect(clues([0, 0])).toEqual([]); });
  it("line solver overlap and contradiction", () => {
    expect(solveLine([4], [-1, -1, -1, -1, -1])).toEqual([-1, 1, 1, 1, -1]);
    expect(solveLine([2, 2], [-1, -1, -1, -1, -1])).toEqual([1, 1, 0, 1, 1]);
    expect(solveLine([], [-1, -1])).toEqual([0, 0]);
    expect(solveLine([3], [-1, 0, -1, -1, -1])).toEqual([0, 0, 1, 1, 1]); expect(solveLine([3], [-1, 0, -1, -1])).toBeNull();
    expect(solveLine([3], [1, 0, -1, -1])).toBeNull();
  });
  it("generated puzzles are uniquely line-solvable", () => {
    for (const [w, s] of [[5, 1], [10, 2], [15, 3]]) {
      const p = generate(w, w, rng(s).next);
      const d = deduce(p.rows, p.cols)!;
      expect(d).toEqual(p.sol);
    }
  });
});
describe("mahjong solitaire", () => {
  it("free rule", () => {
    const pos = layout([[3, 1], [1, 1]]); const s = aliveSet(pos.map((p, id) => ({ ...p, id, face: 0 })));
    expect(isFree({ x: 0, y: 0, z: 0 }, s)).toBe(true); expect(isFree({ x: 1, y: 0, z: 0 }, s)).toBe(false); expect(isFree({ x: 1, y: 0, z: 1 }, s)).toBe(true);
  });
  it("every deal is solvable and every face comes in pairs", () => {
    for (let seed = 1; seed < 6; seed++) {
      const t = deal(layout([[6, 4], [4, 2]]), rng(seed).next);
      expect(t.length).toBe(32);
      const counts = new Map<number, number>(); t.forEach((x) => counts.set(x.face, (counts.get(x.face) ?? 0) + 1));
      for (const c of counts.values()) expect(c % 2).toBe(0);
      expect(solvable(t)).toBe(true);
      expect(freeTiles(t).length).toBeGreaterThan(1);
      expect(matches(t).length).toBeGreaterThan(0);
    }
  });
  it("reshuffle keeps the same faces and stays solvable", () => {
    const t = deal(layout([[6, 4], [4, 2]]), rng(9).next).slice(0, 32);
    const r = reshuffle(t, rng(3).next);
    expect(r.map((x) => x.face).sort()).toEqual(t.map((x) => x.face).sort());
    expect(solvable(r)).toBe(true);
  });
});
import { build } from "@/lib/games/crossword";
import { CLUES } from "@/lib/games/clues";
describe("crossword builder", () => {
  it("places crossing words that agree, with clues", () => {
    for (let s = 1; s < 6; s++) {
      const cw = build(CLUES, 13, 14, rng(s).next);
      expect(cw.entries.length).toBeGreaterThanOrEqual(10);
      for (const e of cw.entries) {
        for (let i = 0; i < e.word.length; i++) expect(cw.grid[e.r + (e.across ? 0 : i)][e.c + (e.across ? i : 0)]).toBe(e.word[i]);
        expect(e.clue.length).toBeGreaterThan(3);
      }
      // every letter run of 2+ in the grid is a placed word (no accidental words)
      const words = new Set(cw.entries.map((e) => `${e.r},${e.c},${e.across}`));
      for (let r = 0; r < 13; r++) for (let c = 0; c < 13; c++) {
        if (!cw.grid[r][c]) continue;
        if (!cw.grid[r][c - 1] && cw.grid[r][c + 1]) expect(words.has(`${r},${c},true`)).toBe(true);
        if (!cw.grid[r - 1]?.[c] && cw.grid[r + 1]?.[c]) expect(words.has(`${r},${c},false`)).toBe(true);
      }
    }
  });
  it("clue bank has no duplicate answers and only letters", () => {
    expect(new Set(CLUES.map((c) => c[0])).size).toBe(CLUES.length);
    for (const [w] of CLUES) expect(w).toMatch(/^[a-z]+$/);
  });
});
import { cut, tabs, piecePath } from "@/lib/games/jigsaw";
describe("jigsaw", () => {
  it("neighbouring pieces have matching tabs and borders are flat", () => {
    const k = cut(5, 4, rng(2).next);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
      const t = tabs(k, r, c);
      if (r === 0) expect(t[0]).toBe(0); if (c === 0) expect(t[3]).toBe(0); if (r === 3) expect(t[2]).toBe(0); if (c === 4) expect(t[1]).toBe(0);
      if (c < 4) expect(t[1]).toBe(-tabs(k, r, c + 1)[3]);
      if (r < 3) expect(t[2]).toBe(-tabs(k, r + 1, c)[0]);
    }
    expect(piecePath([0, 1, -1, 0], 0, 0, 10, 10)).toMatch(/^M 0 0 .* Z$/);
  });
});
import { RIDDLES, check } from "@/lib/games/riddles";
describe("riddles", () => {
  it("every tier has riddles and answers are accepted loosely", () => {
    for (const t of [0, 1, 2, 3, 4]) expect(RIDDLES.filter((r) => r.tier === t).length).toBeGreaterThanOrEqual(4);
    expect(check(RIDDLES[0], "  Footsteps! ")).toBe(true); expect(check(RIDDLES[1], "the keyboard")).toBe(true); expect(check(RIDDLES[1], "piano")).toBe(false);
  });
});
