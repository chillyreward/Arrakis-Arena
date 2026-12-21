import "fake-indexeddb/auto";
import { describe, it, expect } from "vitest";
import { ArenaDB } from "@/lib/store/db";
import { exportBackup, importBackup, validateBackup } from "@/lib/store/backup";

const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), clear: () => m.clear(), key: () => null, length: 0 } as unknown as Storage; };

describe("backup and restore", () => {
  it("round-trips every table and the French progress", async () => {
    const a = new ArenaDB("t-a"), b = new ArenaDB("t-b");
    await a.progress.put({ id: "chess-01-board", done: true, stars: 3, mistakes: 0, at: "2027-01-05" });
    await a.cards.put({ id: "x", deck: "mistakes", payload: { q: 1 }, ef: 2.5, n: 1, interval: 1, lapses: 0, seen: 1, due: "2027-01-06" });
    await a.diary.put({ date: "2027-01-05", best: "b", hard: "h", learned: "l", mood: 4, prompt: "p", answer: "a", updatedAt: 1 });
    await a.activity.add({ date: "2027-01-05", kind: "lesson", label: "The board", at: 1 });
    const sa = mem(); sa.setItem("arrakis-arena:french:v1", '{"v":1}');
    const file = JSON.parse(JSON.stringify(await exportBackup(a, sa)));
    const sb = mem();
    const r = await importBackup(file, b, sb);
    expect(r.counts).toMatchObject({ progress: 1, cards: 1, diary: 1, activity: 1 });
    expect((await b.diary.get("2027-01-05"))!.mood).toBe(4);
    expect(sb.getItem("arrakis-arena:french:v1")).toBe('{"v":1}');
  });
  it("rejects bad files without touching data", async () => {
    const d = new ArenaDB("t-c");
    await d.progress.put({ id: "keep", done: true, stars: 1, mistakes: 0, at: "x" });
    expect(validateBackup({ app: "other" }).ok).toBe(false);
    expect(validateBackup({ app: "arrakis-arena", version: 99, tables: {} }).ok).toBe(false);
    await expect(importBackup({ app: "arrakis-arena", version: 1, tables: { progress: [] } }, d, mem())).rejects.toThrow();
    expect(await d.progress.count()).toBe(1);
  });
});
