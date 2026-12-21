import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { buildTrie, parseList, type Trie } from "@/lib/games/words";
import { solve, trace, points, roll } from "@/lib/games/boggle";
import { emptyBoard, evaluate, generate, applyMove, premium, newBag, N, type Place } from "@/lib/games/scrabble";
import { rng } from "@/lib/lab/rng";

let dict: Set<string>, trie: Trie;
beforeAll(() => { const ws = parseList(readFileSync(path.join(__dirname, "../public/words/full.txt"), "utf8")); dict = new Set(ws); trie = buildTrie(ws); });
const word = (w: string, r: number, c: number, across = true): Place[] => [...w].map((ch, i) => ({ r: across ? r : r + i, c: across ? c + i : c, ch, blank: false }));

describe("dictionary", () => {
  it("has everyday words and drops letter plurals", () => { for (const w of ["cat", "house", "dune", "spice"]) expect(dict.has(w)).toBe(true); expect(dict.has("ts")).toBe(false); expect(dict.size).toBeGreaterThan(50000); });
});
describe("word grid", () => {
  it("finds traced words and rejects untraceable ones", () => {
    const g = ["c", "a", "t", "x", "x", "r", "e", "x", "x", "x", "s", "x", "x", "x", "x", "x"]; // c a t x / x r e x / x x s x / x x x x
    const found = solve(g, 4, trie);
    expect(found.has("cat")).toBe(true); expect(found.has("care")).toBe(true); expect(found.has("rest")).toBe(false);
    expect(trace(g, 4, "cat")).toEqual([0, 1, 2]); expect(trace(g, 4, "tact")).toBeNull();
    for (const w of found) expect(trace(g, 4, w)).not.toBeNull();
  });
  it("scores by length and rolls playable boards", () => {
    expect([3, 4, 5, 6, 7, 8, 9].map((n) => points("x".repeat(n)))).toEqual([1, 1, 2, 3, 5, 11, 11]);
    for (let s = 1; s < 20; s++) expect(solve(roll(4, rng(s).next), 4, trie).size).toBeGreaterThan(3);
  });
});
describe("crossword tiles", () => {
  it("has the standard tile set and premium layout", () => {
    expect(newBag(rng(1).next).length).toBe(100);
    expect(premium(7, 7)).toBe("DW"); expect(premium(0, 0)).toBe("TW"); expect(premium(5, 5)).toBe("TL"); expect(premium(0, 3)).toBe("DL"); expect(premium(7, 6)).toBeNull();
  });
  it("first move rules and scoring", () => {
    const b = emptyBoard();
    expect(evaluate(b, word("cat", 0, 0), dict).ok).toBe(false);
    const r = evaluate(b, word("cat", 7, 6), dict); // C(7,6) A(7,7 DW) T(7,8): (3+1+1)*2 = 10
    expect(r.ok && r.score).toBe(10);
    const bad = evaluate(b, word("xqz", 7, 6), dict); expect(bad.ok).toBe(false);
  });
  it("cross words, connection, premiums only on new tiles", () => {
    let b = applyMove(emptyBoard(), word("cat", 7, 6));
    expect(evaluate(b, word("dog", 2, 2), dict).ok).toBe(false); // not connected
    const r = evaluate(b, word("ts", 7, 9), dict); // CATS? no: T at (7,9) would read CATTS
    expect(r.ok).toBe(false);
    const s = evaluate(b, [{ r: 7, c: 9, ch: "s", blank: false }], dict); // CATS: 3+1+1+1 = 6, DW at centre already used
    expect(s.ok && s.score).toBe(6);
    b = applyMove(b, [{ r: 7, c: 9, ch: "s", blank: false }]);
    const v = evaluate(b, [{ r: 6, c: 6, ch: "a", blank: false }, { r: 8, c: 6, ch: "t", blank: false }], dict); // ACT down through C: A(6,6 DL)=2 + C 3 + T(8,6 DL)=2 → 7
    expect(v.ok && v.score).toBe(7);
  });
  it("blanks score zero, and seven tiles add a 50-point bonus", () => {
    const r = evaluate(emptyBoard(), [...word("cat", 7, 6).map((p, i) => (i === 0 ? { ...p, blank: true } : p))], dict);
    expect(r.ok && r.score).toBe(4);
    const seven = evaluate(emptyBoard(), word("sharpen", 7, 3), dict);
    expect(seven.ok && seven.bingo).toBe(true);
  });
  it("the generator finds only legal moves, including the best obvious one", () => {
    const b = applyMove(emptyBoard(), word("cat", 7, 6));
    const moves = generate(b, ["s", "e", "r", "d", "o", "i", "n"], trie, dict);
    expect(moves.length).toBeGreaterThan(50);
    for (const m of moves.slice(0, 300)) { const e = evaluate(b, m.places, dict); expect(e.ok, JSON.stringify(m.places)).toBe(true); if (e.ok) expect(e.score).toBe(m.score); }
    expect(moves.some((m) => m.words.some((w) => w.word === "cats"))).toBe(true);
    const opening = generate(emptyBoard(), ["d", "u", "n", "e", "x", "x", "x"], trie, dict);
    expect(opening.every((m) => m.places.some((p) => p.r === 7 && p.c === 7))).toBe(true);
    expect(opening.some((m) => m.words[0].word === "dune")).toBe(true);
  });
  it("uses a blank as any letter", () => {
    const m = generate(emptyBoard(), ["d", "u", "n", "?", "q", "q", "q"], trie, dict);
    expect(m.some((x) => x.words[0].word === "dune" && x.places.some((p) => p.blank))).toBe(true);
  });
  it("board size", () => { expect(N).toBe(15); });
});
