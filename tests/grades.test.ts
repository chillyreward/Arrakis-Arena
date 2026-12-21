import { describe, it, expect } from "vitest";
import { band, classFor, neededForTarget, summarise, unitsInTerm, unitsInYear } from "@/lib/school/grades";
import { UNITS, unitBySlug } from "@/lib/school";

describe("grades", () => {
  it("bands and classes", () => {
    expect(band(70).letter).toBe("A"); expect(band(69.9).letter).toBe("B"); expect(band(39).letter).toBe("E");
    expect(classFor(72.5)).toBe("First Class Honours"); expect(classFor(62.7)).toBe("Second Class Honours, Upper Division");
  });
  it("mean, credit-weighted mean and GPA for a semester", () => {
    const u = ["cmt-210", "mat-101"].map((s) => unitBySlug(s)!); // 5 and 3 credits
    const s = summarise(u, { "cmt-210": { score: 80 }, "mat-101": { score: 60 } });
    expect(s.mean).toBe(70); expect(s.weighted).toBeCloseTo((80 * 5 + 60 * 3) / 8, 9); expect(s.gpa).toBeCloseTo((4 * 5 + 3 * 3) / 8, 9); expect(s.credits).toBe(8);
  });
  it("ignores empty and out-of-range scores, and tracks have no credits", () => {
    expect(summarise(UNITS, { "gs-100": { score: 120 } }).units).toBe(0);
    expect(UNITS.filter((u) => u.term === "track").every((u) => !u.credits)).toBe(true);
  });
  it("a unit taken in another semester moves there", () => {
    const g = { "mat-101": { score: 75, term: "y2s2" as const } };
    expect(unitsInTerm(UNITS, g, "y2s2").map((u) => u.slug)).toContain("mat-101");
    expect(unitsInTerm(UNITS, g, "y2s1").map((u) => u.slug)).not.toContain("mat-101");
    expect(unitsInYear(UNITS, g, 2).map((u) => u.slug)).toContain("mat-101");
  });
  it("needed average for a 70 target", () => {
    const degree = UNITS.filter((u) => u.credits && u.term !== "track");
    const g = Object.fromEntries(degree.slice(0, 13).map((u) => [u.slug, { score: 62.7 }]));
    const need = neededForTarget(UNITS, g, 70)!;
    expect((62.7 * 13 + need * (degree.length - 13)) / degree.length).toBeCloseTo(70, 9);
  });
});
