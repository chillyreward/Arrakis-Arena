import { describe, it, expect } from "vitest";
import { band, fineBand, classFor, neededForTarget, summarise, unitsInTerm, unitsInYear, actualTerm } from "@/lib/school/grades";
import { UNITS, unitBySlug } from "@/lib/school";

const U = (s: string) => unitBySlug(s)!;
describe("grades", () => {
  it("band edges: each boundary belongs to the higher band", () => {
    const cases: [number, string, number][] = [[100, "A", 4], [70, "A", 4], [69.99, "B", 3], [60, "B", 3], [59.5, "C", 2], [50, "C", 2], [49, "D", 1], [40, "D", 1], [39.9, "E", 0], [0, "E", 0]];
    for (const [p, l, pts] of cases) { expect(band(p).letter, String(p)).toBe(l); expect(band(p).points).toBe(pts); }
    expect([70, 67, 62, 55, 47, 42, 30].map((p) => fineBand(p).points)).toEqual([4, 3.7, 3.5, 3, 2.5, 2, 0]);
    expect([70, 69.9, 60, 59.9, 50, 49.9, 40, 39.9].map(classFor)).toEqual(["First Class Honours", "Second Class Honours, Upper Division", "Second Class Honours, Upper Division", "Second Class Honours, Lower Division", "Second Class Honours, Lower Division", "Pass", "Pass", "Fail"]);
  });
  it("a full semester worked by hand", () => {
    // CMT 203 (3cr) 72, CMT 205 (3) 65, CMT 208 (3) 58, CMT 210 (5) 81, CMT 212 (3) 69, GS 104 (2) 45
    const units = ["cmt-203", "cmt-205", "cmt-208", "cmt-210", "cmt-212", "gs-104"].map(U);
    expect(units.map((u) => u.credits)).toEqual([3, 3, 3, 5, 3, 2]);
    const g = { "cmt-203": { score: 72 }, "cmt-205": { score: 65 }, "cmt-208": { score: 58 }, "cmt-210": { score: 81 }, "cmt-212": { score: 69 }, "gs-104": { score: 45 } };
    const s = summarise(units, g);
    expect(s.credits).toBe(19);
    expect(s.mean).toBeCloseTo(390 / 6, 10);                          // 72+65+58+81+69+45 = 390 → 65.0
    expect(s.weighted).toBeCloseTo((216 + 195 + 174 + 405 + 207 + 90) / 19, 10); // 1287 / 19 = 67.74
    expect(s.gpa).toBeCloseTo((4 * 3 + 3 * 3 + 2 * 3 + 4 * 5 + 3 * 3 + 1 * 2) / 19, 10); // 58 / 19 = 3.053
    expect(s.gpaFine).toBeCloseTo((4 * 3 + 3.7 * 3 + 3 * 3 + 4 * 5 + 3.7 * 3 + 2.5 * 2) / 19, 10); // 68.2 / 19 = 3.589
    expect(Number(s.gpa!.toFixed(2))).toBe(3.05);
  });
  it("ignores empty and out-of-range scores; a 0 counts", () => {
    expect(summarise(UNITS, { "gs-100": { score: 120 } }).units).toBe(0);
    expect(summarise(UNITS, { "gs-100": { score: -1 } }).units).toBe(0);
    const z = summarise([U("gs-100"), U("mat-111")], { "gs-100": { score: 0 }, "mat-111": { score: 80 } });
    expect(z.units).toBe(2); expect(z.mean).toBe(40); expect(z.gpa).toBeCloseTo((0 * 2 + 4 * 3) / 5, 10);
    expect(UNITS.filter((u) => u.term === "track").every((u) => !u.credits)).toBe(true);
    expect(UNITS.filter((u) => u.term !== "track").every((u) => u.credits && u.credits > 0)).toBe(true);
  });
  it("units sit in the semester actually taken: MAT 101 in 2.2, MAT 262 and PHY 205 in 2.1; a manual move wins", () => {
    expect(actualTerm(U("mat-101"), {})).toBe("y2s2");
    expect(actualTerm(U("mat-262"), {})).toBe("y2s1");
    expect(actualTerm(U("phy-205"), {})).toBe("y2s1");
    const g = { "mat-101": { score: 75, term: "y3s1" as const } };
    expect(unitsInTerm(UNITS, g, "y3s1").map((u) => u.slug)).toContain("mat-101");
    expect(unitsInTerm(UNITS, g, "y2s2").map((u) => u.slug)).not.toContain("mat-101");
    expect(unitsInYear(UNITS, g, 3).map((u) => u.slug)).toContain("mat-101");
  });
  it("needed average lands exactly on the target, by either basis", () => {
    const degree = UNITS.filter((u) => u.credits && u.term !== "track");
    const g = Object.fromEntries(degree.slice(0, 13).map((u, i) => [u.slug, { score: 55 + (i % 4) * 5 }]));
    const mean = neededForTarget(UNITS, g, 70, "mean")!;
    const filled = (x: number) => ({ ...Object.fromEntries(degree.map((u) => [u.slug, { score: x }])), ...g });
    expect(summarise(degree, filled(mean)).mean).toBeCloseTo(70, 9);
    const wtd = neededForTarget(UNITS, g, 70, "weighted")!;
    expect(summarise(degree, filled(wtd)).weighted).toBeCloseTo(70, 9);
    expect(neededForTarget(UNITS, Object.fromEntries(degree.map((u) => [u.slug, { score: 60 }])), 70)).toBeNull();
  });
});
