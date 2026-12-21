import { describe, it, expect } from "vitest";
import { empty, gymStreak, weekCount, isRest, suggestion } from "@/lib/body/body";
describe("gym", () => {
  const b = { ...empty(), startDate: "2027-01-01" };
  it("Thursday is the default rest day", () => { expect(isRest(b, "2027-01-07")).toBe(true); expect(isRest(b, "2027-01-06")).toBe(false); });
  it("rest days do not break the streak, missed days do", () => {
    const g = { ...b, gym: { "2027-01-05": "x", "2027-01-06": "x", "2027-01-08": "x" } }; // Tue, Wed, (Thu rest), Fri
    expect(gymStreak(g, "2027-01-08")).toBe(3);
    expect(gymStreak(g, "2027-01-09")).toBe(3); // Saturday not yet over
    expect(gymStreak(g, "2027-01-10")).toBe(0); // Saturday missed
  });
  it("counts the week Monday to Sunday", () => {
    const g = { ...b, gym: { "2027-01-04": "x", "2027-01-05": "x", "2027-01-11": "x" } };
    expect(weekCount(g, "2027-01-07")).toEqual({ done: 2, planned: 6 });
  });
  it("suggests rest on rest days", () => { expect(suggestion(b, "2027-01-07")).toMatch(/Rest/); expect(suggestion(b, "2027-01-06")).toMatch(/Push/); });
});
