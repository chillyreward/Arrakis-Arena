import { describe, it, expect } from "vitest";
import { QUARTERS, quarterFor, campaignProgress, CAMPAIGN_END } from "@/lib/campaign";
import { tierIndex } from "@/lib/levels/tiers";
describe("campaign", () => {
  it("quarters are contiguous from Jan 2027 to Jan 2029", () => {
    for (let i = 1; i < QUARTERS.length; i++) expect(QUARTERS[i].start > QUARTERS[i - 1].end).toBe(true);
    expect(QUARTERS[QUARTERS.length - 1].end).toBe(CAMPAIGN_END);
  });
  it("tiers never go down and reach Kwisatz Haderach", () => {
    for (let i = 1; i < QUARTERS.length; i++) expect(tierIndex(QUARTERS[i].tier)).toBeGreaterThanOrEqual(tierIndex(QUARTERS[i - 1].tier));
    expect(QUARTERS[QUARTERS.length - 1].tier).toBe("kwisatz");
  });
  it("finds the quarter and progress", () => {
    expect(quarterFor("2027-05-10").id).toBe("2027q2"); expect(quarterFor("2026-12-21").id).toBe("2027q1");
    expect(campaignProgress("2026-12-21")).toBe(0); expect(campaignProgress("2029-06-01")).toBe(1);
  });
});
import { MNEMONICS } from "@/lib/mnemonics";
import { UNITS } from "@/lib/school";
describe("mnemonics", () => {
  it("ids unique, units exist, acronym hooks match their items where they are pure acronyms", () => {
    expect(new Set(MNEMONICS.map((m) => m.id)).size).toBe(MNEMONICS.length);
    const slugs = new Set(UNITS.map((u) => u.slug));
    for (const m of MNEMONICS) if (m.unit) expect(slugs.has(m.unit), m.unit).toBe(true);
    for (const id of ["osi", "tcpip", "acid", "cpu", "mem", "sdlc", "ml-workflow", "search", "sql-order", "git"]) {
      const m = MNEMONICS.find((x) => x.id === id)!;
      const initials = m.hook.split(/\s+/).map((w) => w.replace(/[^A-Za-z]/g, "")[0].toUpperCase()).join("");
      expect(initials, id).toBe(m.items.map((i) => i[0].toUpperCase()).join(""));
    }
  });
});
