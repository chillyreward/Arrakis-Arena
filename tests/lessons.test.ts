import { describe, it, expect } from "vitest";
import { Chess } from "chess.js";
import { ALL_PATHS } from "@/lib/teach/paths";
import { winningMoves } from "@/lib/teach/accept";
import { explainIllegal } from "@/lib/chess/explain";
import { THEMES, themeFor, weekNumber, weekDays } from "@/lib/diary/themes";

describe("lesson data", () => {
  it("ids are unique", () => {
    const ids = ALL_PATHS.flatMap((p) => p.lessons.map((l) => l.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
  for (const p of ALL_PATHS) for (const l of p.lessons) {
    it(`${l.id}: every step is well-formed`, () => {
      expect(l.steps.length).toBeGreaterThan(1);
      l.steps.forEach((s) => {
        if (s.kind === "quiz") { expect(s.options.length).toBeGreaterThanOrEqual(2); expect(new Set(s.options).size).toBe(s.options.length); expect(s.options[s.answer]).toBeTruthy(); }
        if (s.kind === "order") { expect([...s.tokens].sort()).toEqual([...s.answer].sort()); }
        if (s.kind === "type") expect(s.answers.length).toBeGreaterThan(0);
        if (s.kind === "read" && s.board) expect(() => new Chess(s.board!.fen)).not.toThrow();
        if (s.kind === "square") { expect(() => new Chess(s.fen)).not.toThrow(); expect(s.target).toMatch(/^[a-h][1-8]$/); }
        if (s.kind === "move") {
          const c = new Chess(s.fen);
          expect(c.moves().length).toBeGreaterThan(0);
          if (s.accept.type === "tryIllegal") {
            expect(explainIllegal(s.fen, s.accept.from as never, s.accept.to as never)).not.toBeNull();
          } else {
            const w = winningMoves(s.fen, s.accept);
            expect(w.length, `${l.id}: "${s.q}" has no winning move`).toBeGreaterThan(0);
            if (s.accept.type === "san") for (const san of s.accept.moves) expect(c.moves()).toContain(san);
          }
        }
      });
    });
  }
  it("there are 18 chess and 10 French lessons", () => {
    expect(ALL_PATHS.find((p) => p.id === "chess")!.lessons.length).toBe(18);
    expect(ALL_PATHS.find((p) => p.id === "french")!.lessons.length).toBe(10);
  });
});

describe("illegal move explanations", () => {
  const S = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  it("legal moves return null", () => { expect(explainIllegal(S, "e2", "e4")).toBeNull(); expect(explainIllegal(S, "g1", "f3")).toBeNull(); });
  it("wrong geometry", () => { expect(explainIllegal(S, "g1", "g3")!.reason).toMatch(/L/); expect(explainIllegal(S, "f1", "f3")!.reason).toMatch(/diagonal/); });
  it("blocked path", () => { expect(explainIllegal(S, "a1", "a4")!.reason).toMatch(/jump over the friendly pawn on a2/); });
  it("opponent piece and empty square", () => { expect(explainIllegal(S, "e7", "e5")!.kind).toBe("opponent"); expect(explainIllegal(S, "e4", "e5")!.kind).toBe("empty"); });
  it("own piece", () => { expect(explainIllegal(S, "d1", "e2")!.kind).toBe("own"); });
  it("pawn rules", () => {
    expect(explainIllegal(S, "e2", "e5")!.kind).toBe("pawnFar");
    expect(explainIllegal(S, "e2", "d3")!.kind).toBe("pawnDiag");
    expect(explainIllegal("4k3/8/8/8/4P3/8/8/4K3 w - - 0 1", "e4", "e3")!.kind).toBe("backward");
  });
  it("pin and king safety", () => {
    expect(explainIllegal("4k3/3n4/8/1B6/8/8/8/4K3 b - - 0 1", "d7", "f6")!.kind).toBe("pinned");
    expect(explainIllegal("4k3/8/8/8/8/8/8/R3K2r w - - 0 1", "e1", "f1")!.kind).not.toBe("empty");
  });
  it("castling reasons", () => {
    expect(explainIllegal("4k3/8/8/8/8/8/5r2/R3K2R w KQ - 0 1", "e1", "g1")!.reason).toMatch(/f1/);
    expect(explainIllegal("r3k2r/8/8/8/8/8/8/R2QK2R w KQkq - 0 1", "e1", "c1")!.reason).toMatch(/in the way/);
  });
});

describe("diary themes", () => {
  it("has 104 unique themes", () => { expect(THEMES.length).toBe(104); expect(new Set(THEMES.map((t) => t.title)).size).toBe(104); });
  it("maps dates to weeks", () => {
    expect(weekNumber("2027-01-04")).toBe(1); expect(weekNumber("2027-01-10")).toBe(1); expect(weekNumber("2027-01-11")).toBe(2);
    expect(weekNumber("2026-12-21")).toBe(0); expect(themeFor("2028-12-25").week).toBe(104);
    expect(weekNumber("2028-12-31")).toBe(104);
  });
  it("week days run Monday to Sunday", () => { const d = weekDays("2027-01-07"); expect(d[0]).toBe("2027-01-04"); expect(d[6]).toBe("2027-01-10"); });
});
