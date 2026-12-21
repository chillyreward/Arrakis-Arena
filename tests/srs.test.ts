import { describe, it, expect } from "vitest";
import { schedule, freshState, addDays } from "@/lib/srs/scheduler";

const T = "2027-03-01";
describe("SM-2 scheduler properties", () => {
  it("a failed card is due tomorrow and counts a lapse", () => {
    const s = schedule(schedule(undefined, 5, T), 1, T);
    expect(s.due).toBe(addDays(T, 1)); expect(s.lapses).toBe(1); expect(s.n).toBe(0);
  });
  it("ease never drops below 1.3, interval never below 1", () => {
    let s = freshState(T);
    for (let i = 0; i < 200; i++) { s = schedule(s, i % 2 ? 3 : 0, T); expect(s.ef).toBeGreaterThanOrEqual(1.3); expect(s.interval).toBeGreaterThanOrEqual(1); }
  });
  it("a perfect run grows intervals monotonically", () => {
    let s = freshState(T), last = 0;
    for (let i = 0; i < 12; i++) { s = schedule(s, 5, T); expect(s.interval).toBeGreaterThanOrEqual(last); last = s.interval; }
    expect(last).toBeGreaterThan(30);
  });
  it("random grades keep state finite", () => {
    let s = freshState(T); let seed = 7;
    const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
    for (let i = 0; i < 1000; i++) { s = schedule(s, Math.floor(rnd() * 6), T); expect(Number.isFinite(s.ef) && Number.isFinite(s.interval)).toBe(true); }
  });
  it("grade is clamped", () => { expect(schedule(undefined, 99, T).n).toBe(1); expect(schedule(undefined, -4, T).n).toBe(0); });
});
