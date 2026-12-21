import { describe, it, expect } from "vitest";
import { UNITS, TERMS } from "@/lib/school";
import { ALL_PATHS, getPath } from "@/lib/teach/paths";
import { LAB_IDS } from "@/components/lab/ids";
import { TIERS, tierForPosition } from "@/lib/levels/tiers";
import { GAME_LEVELS } from "@/lib/levels/game-levels";
import { GAMES } from "@/lib/games";
import { SORTERS, makeInput } from "@/lib/lab/sorting";
import { apply1, cnot, grover, measure, prob, probOne, zero } from "@/lib/lab/quantum";
import { rng } from "@/lib/lab/rng";

const LISTED = ["GS 100", "MAT 111", "CMT 100", "CMT 102", "CMT 104", "CMT 106", "CMT 108", "GS 101", "GS 103", "MAT 104", "CMT 101", "CMT 110", "CMT 107", "CMT 109",
  "GS 104", "MAT 101", "CMT 203", "CMT 205", "CMT 208", "CMT 210", "CMT 212",
  "MAT 200", "MAT 262", "PHY 205", "CMT 201", "CMT 206", "CMT 209", "CMT 211", "CMT 300", "CMT 302", "CMT 304", "CMT 308", "CMT 310", "CMT 314",
  "CMT 301", "CMT 307", "CMT 317", "CMT 311", "CMT 313", "CMT 316", "CMT 320", "CMT 400", "CMT 429", "CMT 408", "CMT 432", "CMT 434", "CMT 440", "CMT 443",
  "CMT 403", "CMT 407", "CMT 439", "CMT 441", "CMT 442", "CMT 445"];

describe("School data", () => {
  it("covers every unit on the list, once", () => {
    const codes = UNITS.filter((u) => u.code !== "Track").map((u) => u.code);
    expect([...codes].sort()).toEqual([...LISTED].sort());
  });
  it("has the extra tracks asked for", () => {
    const slugs = UNITS.map((u) => u.slug);
    for (const s of ["quantum", "javascript", "java", "html-css", "php", "databases", "robotics", "hardware", "systems", "video-editing", "blender", "business", "communication"]) expect(slugs).toContain(s);
  });
  it("slugs are unique, lowercase and url-safe", () => {
    const s = UNITS.map((u) => u.slug); expect(new Set(s).size).toBe(s.length);
    for (const x of s) expect(x).toMatch(/^[a-z0-9-]+$/);
  });
  for (const u of UNITS) it(`${u.slug} is complete`, () => {
    expect(TERMS.map((t) => t.id)).toContain(u.term);
    expect(u.what.length).toBeGreaterThan(80); expect(u.why.length).toBeGreaterThan(60);
    expect(u.expect.length).toBeGreaterThan(0);
    expect(u.topics.length).toBeGreaterThan(0); for (const t of u.topics) expect(t.points.length).toBeGreaterThan(0);
    expect(u.books.length).toBeGreaterThanOrEqual(1); expect(u.watch.length).toBeGreaterThanOrEqual(1);
    expect(u.coursework.length).toBeGreaterThan(0); expect(u.practice.length).toBeGreaterThan(0);
    expect(u.projects.length).toBe(5);
    expect(u.projects.map((p) => p.tier)).toEqual(TIERS.map((t) => t.id));
    for (const p of u.paths ?? []) expect(getPath(p), `${u.slug} → ${p}`).toBeTruthy();
    // topic ids must be unique within a unit, since progress is keyed by them
    const ids = u.topics.flatMap((t) => t.points.map((p) => `${t.title}::${p}`)); expect(new Set(ids).size).toBe(ids.length);
    const pt = u.projects.map((p) => p.title); expect(new Set(pt).size).toBe(pt.length);
  });
  it("every Path is reachable from the School or the Paths index", () => {
    const linked = new Set(UNITS.flatMap((u) => u.paths ?? []));
    for (const p of ALL_PATHS) if (!["chess", "french", "spanish"].includes(p.id)) expect(linked.has(p.id), p.id).toBe(true);
  });
  it("every lab a lesson uses exists", () => {
    for (const p of ALL_PATHS) for (const l of p.lessons) for (const s of l.steps) if (s.kind === "read" && s.lab) expect(LAB_IDS as readonly string[]).toContain(s.lab);
  });
});

describe("Dune tiers", () => {
  it("five tiers, and every playable game describes all five", () => {
    expect(TIERS.map((t) => t.name)).toEqual(["Pyon", "Fremen", "Fedaykin", "Sardaukar", "Kwisatz Haderach"]);
    for (const g of GAMES.filter((x) => x.playable)) { expect(GAME_LEVELS[g.slug], g.slug).toBeTruthy(); for (const t of TIERS) expect(GAME_LEVELS[g.slug][t.id].length).toBeGreaterThan(5); }
  });
  it("lesson tiers rise along a Path", () => {
    expect(tierForPosition(0, 10).id).toBe("pyon"); expect(tierForPosition(9, 10).id).toBe("kwisatz");
    expect(tierForPosition(0, 1).id).toBe("pyon"); expect(tierForPosition(4, 5).id).toBe("kwisatz");
  });
});

describe("Neural networks numbers", () => {
  const step = (z: number) => (z > 0 ? 1 : 0);
  it("AND, OR and the XOR network", () => {
    const xor = (a: number, b: number) => step(step(a + b - 0.5) - step(a + b - 1.5) - 0.5);
    expect([xor(0, 0), xor(0, 1), xor(1, 0), xor(1, 1)]).toEqual([0, 1, 1, 0]);
    expect([[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => step(a + b - 1.5))).toEqual([0, 0, 0, 1]);
  });
  it("parameter count", () => { expect(784 * 128 + 128).toBe(100480); });
  it("backprop by hand", () => {
    const s = (z: number) => 1 / (1 + Math.exp(-z));
    const x = 1, t = 1, w1 = 0, w2 = 1, h = s(w1 * x), y = w2 * h;
    expect(0.5 * (y - t) ** 2).toBeCloseTo(0.125); expect((y - t) * h).toBeCloseTo(-0.25);
    expect((y - t) * w2 * h * (1 - h) * x).toBeCloseTo(-0.125); expect(w2 - 1 * ((y - t) * h)).toBeCloseTo(1.25);
    // numerical gradient check
    const L = (a: number, b: number) => 0.5 * (b * s(a * x) - t) ** 2, e = 1e-6;
    expect((L(w1 + e, w2) - L(w1 - e, w2)) / (2 * e)).toBeCloseTo(-0.125, 6);
  });
  it("vanishing gradient and softmax gradient", () => { expect(0.25 ** 10).toBeCloseTo(9.5e-7, 7); expect(0.5 - 1).toBe(-0.5); });
  it("convolution shapes and parameters", () => {
    const out = (W: number, K: number, P: number, S: number) => Math.floor((W - K + 2 * P) / S) + 1;
    expect(out(32, 5, 0, 1)).toBe(28); expect(out(224, 7, 3, 2)).toBe(112); expect(out(50, 3, 1, 1)).toBe(50);
    expect(3 * 3 * 64 * 128 + 128).toBe(73856);
  });
});

describe("Data structures numbers", () => {
  it("n log n at 1000 and binary search", () => { expect(Math.round(1000 * Math.log2(1000))).toBe(9966); expect(Math.ceil(Math.log2(1_000_000))).toBe(20); });
  it("dynamic array copies", () => { let cap = 1, copies = 0; for (let n = 1; n <= 1000; n++) if (n > cap) { copies += cap; cap *= 2; } expect(copies).toBe(1023); });
  it("stack trace", () => { const s: number[] = []; const out: number[] = []; s.push(1, 2, 3); out.push(s.pop()!); s.push(4); out.push(s.pop()!, s.pop()!); expect(out.at(-1)).toBe(2); });
  it("linear probing", () => { const t: (number | null)[] = Array(7).fill(null); for (const k of [10, 17, 24]) { let i = k % 7; while (t[i] !== null) i = (i + 1) % 7; t[i] = k; } expect(t.indexOf(24)).toBe(5); });
  it("BST traversals and degenerate height", () => {
    type N = { k: number; l?: N; r?: N }; const ins = (n: N | undefined, k: number): N => (!n ? { k } : k < n.k ? { ...n, l: ins(n.l, k) } : { ...n, r: ins(n.r, k) });
    const inorder = (n?: N): number[] => (n ? [...inorder(n.l), n.k, ...inorder(n.r)] : []);
    const pre = (n?: N): number[] => (n ? [n.k, ...pre(n.l), ...pre(n.r)] : []);
    const height = (n?: N): number => (n ? 1 + Math.max(height(n.l), height(n.r)) : 0);
    let root: N | undefined; for (const k of [50, 30, 70, 20, 40]) root = ins(root, k);
    expect(inorder(root)).toEqual([20, 30, 40, 50, 70]); expect(pre(root)).toEqual([50, 30, 20, 40, 70]);
    let chain: N | undefined; for (const k of [1, 2, 3, 4, 5]) chain = ins(chain, k); expect(height(chain) - 1).toBe(4);
  });
  it("heap indices and complete graph", () => { expect([2 * 3 + 1, 2 * 3 + 2]).toEqual([7, 8]); expect(Math.floor((8 - 1) / 2)).toBe(3); expect((10 * 9) / 2).toBe(45); });
  it("Dijkstra example", () => {
    const E: [string, string, number][] = [["A", "B", 4], ["A", "C", 1], ["C", "B", 2], ["B", "D", 1], ["C", "D", 6]];
    const d: Record<string, number> = { A: 0, B: Infinity, C: Infinity, D: Infinity }; const done = new Set<string>();
    while (done.size < 4) { const u = Object.keys(d).filter((k) => !done.has(k)).sort((a, b) => d[a] - d[b])[0]; done.add(u);
      for (const [a, b, w] of E) for (const [x, y] of [[a, b], [b, a]]) if (x === u && d[u] + w < d[y]) d[y] = d[u] + w; }
    expect(d.D).toBe(4);
  });
  it("sorting lab counts match the lesson", () => {
    const sorted = makeInput(100, "sorted", Math.random);
    expect(SORTERS.insertion(sorted).comparisons).toBe(99);
    expect(SORTERS.quick(sorted).comparisons).toBe(4950);
    for (const k of Object.keys(SORTERS) as (keyof typeof SORTERS)[]) for (const o of ["random", "sorted", "reversed"] as const) {
      const a = makeInput(150, o, rng(3).next); expect(SORTERS[k](a).sorted).toEqual([...a].sort((x, y) => x - y));
    }
    const m = SORTERS.merge(makeInput(1024, "random", rng(1).next)).comparisons; expect(m).toBeLessThanOrEqual(1024 * 10); expect(m).toBeGreaterThan(1024 * 8);
  });
});

describe("Quantum numbers", () => {
  const close = (a: number[], b: number[]) => a.forEach((x, i) => expect(x).toBeCloseTo(b[i], 9));
  it("H makes 50/50 and HH undoes it", () => { const s = apply1(zero(1), "H", 0); close(prob(s), [0.5, 0.5]); close(prob(apply1(s, "H", 0)), [1, 0]); });
  it("HZH = X", () => { close(prob(apply1(apply1(apply1(zero(1), "H", 0), "Z", 0), "H", 0)), [0, 1]); });
  it("Bell state", () => {
    const b = cnot(apply1(zero(2), "H", 0), 0, 1); close(prob(b), [0.5, 0, 0, 0.5]);
    const m = measure(b, 0, 0.1); expect(m.bit).toBe(1); expect(probOne(m.state, 1)).toBeCloseTo(1, 9);
  });
  it("Born rule examples", () => { expect((Math.sqrt(3) / 2) ** 2).toBeCloseTo(0.75); expect(2 ** 10).toBe(1024); });
  it("Grover: N = 4 certain after 1, N = 8 about 94.5% after 2", () => {
    expect(prob(grover(2, 2, 1))[2]).toBeCloseTo(1, 9);
    expect(prob(grover(3, 5, 2))[5]).toBeCloseTo(0.9453, 3);
    expect(Math.round((Math.PI / 4) * Math.sqrt(1e6))).toBe(785);
  });
});

describe("Operating systems numbers", () => {
  it("FCFS, SJF and round robin waits", () => {
    const fcfs = (b: number[]) => { let t = 0; return b.map((x) => { const w = t; t += x; return w; }); };
    const avg = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
    expect(avg(fcfs([24, 3, 3]))).toBe(17); expect(avg(fcfs([3, 3, 24]))).toBe(3);
    // round robin, q = 4, all arrive at 0
    const burst = [24, 3, 3], left = [...burst], finish = [0, 0, 0]; let t = 0; const q = [0, 1, 2];
    while (q.length) { const p = q.shift()!; const run = Math.min(4, left[p]); t += run; left[p] -= run; if (left[p]) q.push(p); else finish[p] = t; }
    const waits = finish.map((f, i) => f - burst[i]); expect(waits).toEqual([6, 4, 7]); expect(avg(waits).toFixed(2)).toBe("5.67");
  });
  it("page and offset", () => { expect(0x3a7f >> 12).toBe(3); expect(0x3a7f & 0xfff).toBe(0xa7f); });
  it("FIFO 15, LRU 12, OPT 9 page faults", () => {
    const ref = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1], F = 3;
    const fifo = () => { const f: number[] = []; let n = 0; for (const p of ref) if (!f.includes(p)) { n++; if (f.length === F) f.shift(); f.push(p); } return n; };
    const lru = () => { const f: number[] = []; let n = 0; for (const p of ref) { const i = f.indexOf(p); if (i >= 0) f.splice(i, 1); else { n++; if (f.length === F) f.shift(); } f.push(p); } return n; };
    const opt = () => { const f: number[] = []; let n = 0; ref.forEach((p, i) => { if (f.includes(p)) return; n++; if (f.length < F) { f.push(p); return; }
      const next = f.map((x) => { const j = ref.indexOf(x, i + 1); return j < 0 ? Infinity : j; }); f[next.indexOf(Math.max(...next))] = p; }); return n; };
    expect([fifo(), lru(), opt()]).toEqual([15, 12, 9]);
  });
});

describe("Web, SQL and Java numbers", () => {
  it("event loop order", async () => {
    const out: string[] = [];
    out.push("A"); setTimeout(() => out.push("B"), 0); Promise.resolve().then(() => out.push("C")); out.push("D");
    await new Promise((r) => setTimeout(r, 10)); expect(out.join(" ")).toBe("A D C B");
  });
  it("box model", () => { expect(200 + 2 * 20 + 2 * 1).toBe(242); expect(200 - 2 * 20 - 2 * 1).toBe(158); });
  it("joins and grouping on the chama tables", () => {
    const members = [1, 2, 3], contrib = [{ id: 1, m: 1, a: 500 }, { id: 2, m: 1, a: 700 }, { id: 3, m: 2, a: 300 }];
    const inner = members.flatMap((m) => contrib.filter((c) => c.m === m)); expect(inner.length).toBe(3);
    const left = members.flatMap((m) => { const r = contrib.filter((c) => c.m === m); return r.length ? r : [null]; }); expect(left.length).toBe(4);
    expect(members.length * contrib.length).toBe(9);
    const totals = members.map((m) => contrib.filter((c) => c.m === m && c.a >= 300).reduce((s, c) => s + c.a, 0)).filter((x) => x > 400); expect(totals).toEqual([1200]);
  });
  it("ranks with ties", () => {
    const sc = [90, 90, 80];
    const rank = sc.map((x) => sc.filter((y) => y > x).length + 1), dense = sc.map((x) => new Set(sc.filter((y) => y > x)).size + 1);
    expect(rank).toEqual([1, 1, 3]); expect(dense).toEqual([1, 1, 2]);
  });
  it("sum 1..10", () => { expect((10 * 11) / 2).toBe(55); });
});
