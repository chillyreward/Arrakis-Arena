import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { CODELAB_EXCERPTS, CODELAB_PATH } from "@/lib/teach/codelab-path";
import { schedule, freshState } from "@/lib/srs/scheduler";
import { ALL_PATHS } from "@/lib/teach/paths";

const norm = (s: string) => s.replace(/\r\n/g, "\n").replace(/[ \t]+$/gm, "").trim();
describe("Code Lab excerpts are real", () => {
  for (const ex of CODELAB_EXCERPTS) {
    it(`${ex.file} contains the excerpt verbatim (${ex.src.trim().slice(0, 28)}…)`, () => {
      const file = norm(readFileSync(path.join(__dirname, "..", ex.file), "utf8"));
      expect(file.includes(norm(ex.src))).toBe(true);
    });
  }
});
describe("Code Lab numbers", () => {
  const run = (grades: number[]) => { let s = freshState("2027-01-01"); for (const g of grades) s = schedule(s, g, "2027-01-01"); return s; };
  it("three grade-5 reviews give an 8-day interval, ef 2.8", () => { const s = run([5, 5, 5]); expect(s.interval).toBe(8); expect(s.ef).toBeCloseTo(2.8, 10); });
  it("grade 4 leaves ef unchanged", () => { expect(run([4]).ef).toBeCloseTo(2.5, 10); });
  it("a lapse returns tomorrow", () => { expect(run([5, 5, 2]).interval).toBe(1); });
  it("ef 2.0, interval 10, streak 5, grade 4 gives 20 and ef unchanged", () => {
    const s = schedule({ ef: 2.0, n: 5, interval: 10, lapses: 0, seen: 5, due: "2027-01-01" }, 4, "2027-01-01");
    expect(s.interval).toBe(20); expect(s.ef).toBeCloseTo(2.0, 10);
  });
  it("grade 3 lowers ef by 0.14", () => { expect(run([3]).ef).toBeCloseTo(2.5 - 0.14, 10); });
  it("exact-cover sizes", () => { expect(9 * 9 * 9).toBe(729); expect(4 * 81).toBe(324); });
  it("Knuth-Moore best case for b=10, d=6", () => { expect(10 ** 3 + 10 ** 3 - 1).toBe(1999); });
});
describe("Code Lab structure", () => {
  it("is registered", () => { expect(ALL_PATHS.map((p) => p.id)).toContain("codelab"); });
  it("lesson ids are unique and every quiz answer index is valid", () => {
    const ids = CODELAB_PATH.lessons.map((l) => l.id); expect(new Set(ids).size).toBe(ids.length);
    for (const l of CODELAB_PATH.lessons) for (const s of l.steps) {
      if (s.kind === "quiz") { expect(s.answer, s.q).toBeGreaterThanOrEqual(0); expect(s.answer, s.q).toBeLessThan(s.options.length); expect(new Set(s.options).size, s.q).toBe(s.options.length); }
      if (s.kind === "order") expect([...s.tokens].sort(), s.q).toEqual([...s.answer].sort());
    }
  });
});
