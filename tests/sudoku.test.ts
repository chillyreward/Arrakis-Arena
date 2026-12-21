import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import bank from "@/lib/games/sudoku-bank.json";
import { candidates, conflicts, nextHint } from "@/lib/games/sudoku-logic";
import { sudokuFromBytes, type SudokuWasm } from "@/lib/engines/wasm";

let sd: SudokuWasm;
beforeAll(async () => { sd = await sudokuFromBytes(readFileSync(path.join(__dirname, "../public/engines/sudoku.wasm"))); });
const digits = (s: string) => Array.from(s, (c) => +c);

describe("Sudoku bank (built by tools/sudoku_bank.py)", () => {
  const all = Object.entries(bank.grades).flatMap(([g, list]) => list.map((p) => ({ g, ...p })));
  it("has 40 of each grade", () => { for (const g of ["singles", "pairs", "hard"]) expect((bank.grades as Record<string, unknown[]>)[g].length).toBe(40); });
  it("every puzzle has exactly one solution, found independently by the C++ Dancing Links solver, equal to the stored one", () => {
    for (const p of all) { const r = sd.solve(digits(p.puzzle), 2); expect(r.count, p.puzzle).toBe(1); expect(r.solution.join(""), p.puzzle).toBe(p.solution); }
  });
  it("clue counts are right and no puzzle repeats", () => {
    expect(new Set(all.map((p) => p.puzzle)).size).toBe(all.length);
    for (const p of all) expect(digits(p.puzzle).filter(Boolean).length).toBe(p.clues);
  });
  it("hints are always correct, and the 'singles' puzzles can be finished by hints alone", () => {
    for (const p of bank.grades.singles) {
      const g = digits(p.puzzle), sol = digits(p.solution);
      for (let guard = 0; guard < 81 && g.includes(0); guard++) {
        const h = nextHint(g); expect(h, p.puzzle).not.toBeNull();
        expect(h!.digit).toBe(sol[h!.cell]); g[h!.cell] = h!.digit;
      }
      expect(g).toEqual(sol);
    }
  });
  it("hints on harder puzzles are still never wrong", () => {
    for (const p of [...bank.grades.pairs, ...bank.grades.hard]) { const g = digits(p.puzzle), sol = digits(p.solution); const h = nextHint(g); if (h) expect(h.digit).toBe(sol[h.cell]); }
  });
});

describe("helpers", () => {
  it("candidates exclude peers' digits", () => { const g = Array(81).fill(0); g[1] = 5; g[9] = 7; expect(candidates(g, 0)).not.toContain(5); expect(candidates(g, 0)).not.toContain(7); expect(candidates(g, 0).length).toBe(7); });
  it("conflicts finds duplicates", () => { const g = Array(81).fill(0); g[0] = 4; g[8] = 4; g[40] = 4; expect([...conflicts(g)].sort((a, b) => a - b)).toEqual([0, 8]); });
});
