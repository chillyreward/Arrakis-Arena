import { describe, it, expect } from "vitest";
import { quizOrder } from "@/lib/teach/shuffle";
import { ALL_PATHS } from "@/lib/teach/paths";

describe("quiz option order", () => {
  it("is a permutation, and the same every time for the same question", () => {
    for (const n of [2, 3, 4, 5]) { const a = quizOrder("What is 2+2?", n); expect([...a].sort()).toEqual(Array.from({ length: n }, (_, i) => i)); expect(quizOrder("What is 2+2?", n)).toEqual(a); }
  });
  it("spreads the correct answer across positions in every Path", () => {
    for (const p of ALL_PATHS) {
      const qs = p.lessons.flatMap((l) => l.steps).filter((s) => s.kind === "quiz") as Extract<(typeof p.lessons)[0]["steps"][0], { kind: "quiz" }>[];
      if (qs.length < 20) continue;
      const first = qs.filter((q) => quizOrder(q.q, q.options.length)[0] === q.answer).length;
      // with 4 options the right answer shows first about 25% of the time; far more than half would be a tell
      expect(first / qs.length, p.id).toBeLessThan(0.45);
    }
  });
});
