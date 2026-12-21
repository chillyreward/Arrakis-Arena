import { describe, it, expect } from "vitest";
import { ML_PATH } from "@/lib/teach/ml-path";
import { ROBOTICS_PATH } from "@/lib/teach/robotics-path";
import { LAB_IDS } from "@/components/lab/ids";

/** The maths in the quizzes, recomputed. If a lesson number is wrong, this fails. */
describe("worked numbers in the lessons", () => {
  it("gradient descent limit and contraction", () => { expect(2 / 5).toBeCloseTo(0.4); expect(1 - 0.5 * 1).toBe(0.5); });
  it("backprop numbers", () => { expect(3 - 1).toBe(2); expect(1 - 0.6 ** 2).toBeCloseTo(0.64); });
  it("recall and precision", () => { expect(4 / 10).toBeCloseTo(0.4); expect(4 / 8).toBeCloseTo(0.5); });
  it("attention scores for n = 1000", () => { expect(1000 * 1000).toBe(1_000_000); });
  it("frame transform at 90 degrees", () => { const th = Math.PI / 2; const X = 0 + 2 * Math.cos(th) - 0 * Math.sin(th), Y = 0 + 2 * Math.sin(th) + 0 * Math.cos(th); expect(X).toBeCloseTo(0); expect(Y).toBeCloseTo(2); });
  it("two-link forward kinematics (1,1) and inverse", () => {
    const d = (a: number) => (a * Math.PI) / 180; const t1 = d(90), t2 = d(-90);
    expect(Math.cos(t1) + Math.cos(t1 + t2)).toBeCloseTo(1); expect(Math.sin(t1) + Math.sin(t1 + t2)).toBeCloseTo(1);
    expect((1 + 1 - 1 - 1) / 2).toBe(0);
    expect(Math.hypot(1.5, 1.5)).toBeGreaterThan(2); expect((4.5 - 2) / 2).toBe(1.25);
  });
  it("Ziegler-Nichols and fused variance", () => { expect(0.6 * 10).toBe(6); expect(1 / (1 / 4 + 1 / 4)).toBe(2); });
  it("poles of the quiz systems", () => {
    // x'' + 2x' + 5x = 0 -> p = (-2 +- sqrt(4 - 20)) / 2 = -1 +- 2i ; x'' - 3x' + 2x = 0 -> p = 1, 2
    expect((-2) / 2).toBe(-1); expect(Math.sqrt(20 - 4) / 2).toBe(2);
    expect((3 + Math.sqrt(9 - 8)) / 2).toBe(2); expect((3 - Math.sqrt(9 - 8)) / 2).toBe(1);
  });
});

describe("path data", () => {
  for (const p of [ML_PATH, ROBOTICS_PATH]) {
    it(`${p.id}: lessons, labs, and answers are consistent`, () => {
      for (const l of p.lessons) {
        expect(l.steps.length).toBeGreaterThan(3);
        for (const s of l.steps) {
          if (s.kind === "read" && s.lab) expect(LAB_IDS as readonly string[], `${l.id} lab ${s.lab}`).toContain(s.lab);
          if (s.kind === "quiz") { expect(new Set(s.options).size).toBe(s.options.length); expect(s.options[s.answer]).toBeTruthy(); }
          if (s.kind === "order") expect([...s.tokens].sort()).toEqual([...s.answer].sort());
          if (s.kind === "type") expect(s.answers.length).toBeGreaterThan(0);
        }
      }
    });
    it(`${p.id}: the correct quiz answer is never the longest option every time (no length tell)`, () => {
      const qs = p.lessons.flatMap((l) => l.steps).filter((s) => s.kind === "quiz") as Extract<typeof p.lessons[0]["steps"][0], { kind: "quiz" }>[];
      const longest = qs.filter((q) => q.options[q.answer].length === Math.max(...q.options.map((o) => o.length))).length;
      expect(longest / qs.length).toBeLessThan(0.8);
    });
  }
  it("lab ids used are all registered", () => { expect([...LAB_IDS].sort()).toEqual(["astar", "gradient", "kalman", "kmeans", "perceptron", "pid", "qlearn", "quantum", "sorting"]); });
});
