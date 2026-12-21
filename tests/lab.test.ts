import { describe, it, expect } from "vitest";
import { rng } from "@/lib/lab/rng";
import * as gd from "@/lib/lab/gradient";
import * as pc from "@/lib/lab/perceptron";
import * as km from "@/lib/lab/kmeans";
import * as ql from "@/lib/lab/qlearn";
import * as pid from "@/lib/lab/pid";
import { astar } from "@/lib/lab/astar";
import * as kf from "@/lib/lab/kalman";

describe("rng", () => {
  it("is repeatable and roughly standard normal", () => {
    expect(rng(5).next()).toBe(rng(5).next());
    const r = rng(1); const xs = Array.from({ length: 20000 }, () => r.normal());
    const m = xs.reduce((a, b) => a + b) / xs.length; const v = xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length;
    expect(Math.abs(m)).toBeLessThan(0.03); expect(Math.abs(v - 1)).toBeLessThan(0.05);
  });
});

describe("gradient descent", () => {
  const bowl = { a: 1, b: 10 };
  it("converges below the stability limit and diverges above it", () => {
    expect(gd.stableLimit(bowl)).toBeCloseTo(0.2);
    const ok = gd.run(bowl, { x: 4, y: 4 }, 0.15, 0, 200).at(-1)!;
    expect(gd.loss(bowl, ok)).toBeLessThan(1e-6);
    const bad = gd.run(bowl, { x: 4, y: 4 }, 0.25, 0, 60).at(-1)!;
    expect(gd.loss(bowl, bad)).toBeGreaterThan(1e3);
  });
  it("momentum beats plain descent on a thin valley at the same learning rate", () => {
    const thin = { a: 1, b: 100 };
    const plain = gd.run(thin, { x: 5, y: 1 }, 0.015, 0, 150).at(-1)!;
    const heavy = gd.run(thin, { x: 5, y: 1 }, 0.015, 0.9, 150).at(-1)!;
    expect(gd.loss(thin, heavy)).toBeLessThan(gd.loss(thin, plain));
  });
});

describe("perceptron", () => {
  const sep = (seed: number, n = 60): pc.Pt[] => { const r = rng(seed); return Array.from({ length: n }, () => { const x = r.next() * 2 - 1, y = r.next() * 2 - 1; const s = 0.3 * x - 0.5 * y + 0.1; return Math.abs(s) < 0.1 ? null : { x, y, label: (s > 0 ? 1 : -1) as 1 | -1 }; }).filter(Boolean) as pc.Pt[]; };
  it("converges on separable data (Novikoff) and classifies everything", () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const pts = sep(seed); const r = pc.train(pts);
      expect(r.converged).toBe(true);
      expect(pts.every((p) => pc.predict(r.model, p.x, p.y) === p.label)).toBe(true);
    }
  });
  it("cannot learn XOR", () => {
    const xor: pc.Pt[] = [{ x: 0, y: 0, label: -1 }, { x: 1, y: 1, label: -1 }, { x: 0, y: 1, label: 1 }, { x: 1, y: 0, label: 1 }];
    expect(pc.train(xor, 500).converged).toBe(false);
  });
});

describe("k-means", () => {
  const blobs = (seed: number) => { const r = rng(seed); const cs = [{ x: -3, y: 0 }, { x: 3, y: 0 }, { x: 0, y: 4 }]; return cs.flatMap((c) => Array.from({ length: 40 }, () => ({ x: c.x + r.normal() * 0.4, y: c.y + r.normal() * 0.4 }))); };
  it("never increases inertia and finds three well-separated blobs", () => {
    const pts = blobs(7); const r = km.fit(pts, 3, rng(3).next);
    for (let i = 1; i < r.history.length; i++) expect(r.history[i]).toBeLessThanOrEqual(r.history[i - 1] + 1e-9);
    const sizes = [0, 1, 2].map((k) => r.labels.filter((l) => l === k).length).sort();
    expect(sizes).toEqual([40, 40, 40]);
  });
});

describe("q-learning", () => {
  it("learns a safe path to the sietch", () => {
    const w = ql.DEFAULT_WORLD; const q = ql.emptyQ(w); const r = rng(11).next;
    for (let i = 0; i < 3000; i++) ql.episode(w, q, r, 0.5, 0.95, Math.max(0.05, 1 - i / 1500));
    const path = ql.policyPath(w, q);
    const last = path.at(-1)!;
    expect(w.rows[last.r][last.c]).toBe("G");
    expect(path.every((p) => w.rows[p.r][p.c] !== "W")).toBe(true);
    expect(path.length - 1).toBe(8); // the shortest safe route on this map
  });
});

describe("PID", () => {
  const target = 10;
  it("P alone leaves a steady-state error under a constant gust; adding I removes it", () => {
    const p = pid.simulate(pid.DEFAULT_PLANT, { kp: 8, ki: 0, kd: 4 }, target, 20);
    const pi = pid.simulate(pid.DEFAULT_PLANT, { kp: 8, ki: 6, kd: 4 }, target, 20);
    expect(pid.finalError(p, target)).toBeGreaterThan(0.5);
    expect(pid.finalError(pi, target)).toBeLessThan(0.05);
  });
  it("too much gain and too little damping rings and overshoots", () => {
    const wild = pid.simulate(pid.DEFAULT_PLANT, { kp: 30, ki: 0, kd: 0.2 }, target, 12);
    const calm = pid.simulate(pid.DEFAULT_PLANT, { kp: 8, ki: 6, kd: 6 }, target, 12);
    expect(pid.overshoot(wild, target)).toBeGreaterThan(pid.overshoot(calm, target));
  });
});

describe("A*", () => {
  const bfs = (grid: string[], from: { r: number; c: number }, to: { r: number; c: number }) => {
    // Dijkstra with the same costs, simple and slow, as the oracle
    const R = grid.length, C = grid[0].length; const d = Array.from({ length: R }, () => Array(C).fill(Infinity)); d[from.r][from.c] = 0;
    const q = [[from.r, from.c]];
    while (q.length) { q.sort((a, b) => d[a[0]][a[1]] - d[b[0]][b[1]]); const [r, c] = q.shift()!; for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nr = r + dr, nc = c + dc; if (nr < 0 || nc < 0 || nr >= R || nc >= C || grid[nr][nc] === "#") continue; const nd = d[r][c] + (grid[nr][nc] === "~" ? 3 : 1); if (nd < d[nr][nc]) { d[nr][nc] = nd; q.push([nr, nc]); } } }
    return d[to.r][to.c];
  };
  it("matches Dijkstra on random maps (optimal, and finds no path exactly when none exists)", () => {
    const r = rng(42);
    for (let t = 0; t < 120; t++) {
      const grid = Array.from({ length: 9 }, () => Array.from({ length: 11 }, () => { const x = r.next(); return x < 0.22 ? "#" : x < 0.4 ? "~" : "."; }).join(""));
      const set = (g: string[], rr: number, cc: number) => g.map((row, i) => (i === rr ? row.slice(0, cc) + "." + row.slice(cc + 1) : row));
      let g = set(grid, 0, 0); g = set(g, 8, 10);
      const res = astar(g, { r: 0, c: 0 }, { r: 8, c: 10 });
      const want = bfs(g, { r: 0, c: 0 }, { r: 8, c: 10 });
      if (want === Infinity) expect(res).toBeNull(); else { expect(res).not.toBeNull(); expect(res!.cost).toBe(want); }
    }
  });
  it("expands fewer cells than blind search would on an open map", () => {
    const g = Array(15).fill(".".repeat(15));
    const a = astar(g, { r: 0, c: 0 }, { r: 14, c: 14 })!; const dij = astar(g, { r: 0, c: 0 }, { r: 14, c: 14 }, false, 0)!;
    expect(a.expanded.length).toBeLessThan(dij.expanded.length);
    expect(a.cost).toBe(dij.cost);
  });
});

describe("Kalman filter", () => {
  it("tracks a moving thing better than the raw measurements", () => {
    const r = rng(9); const dt = 0.1, R = 4, trueV = 2;
    let f = kf.init(0, R), rawErr = 0, kfErr = 0, n = 0;
    for (let i = 1; i <= 300; i++) {
      const truth = trueV * i * dt; const z = truth + r.normal() * Math.sqrt(R);
      f = kf.predict(f, dt, 0.01); const u = kf.update(f, z, R); f = u.f;
      if (i > 50) { rawErr += (z - truth) ** 2; kfErr += (f.x[0] - truth) ** 2; n++; }
    }
    expect(kfErr / n).toBeLessThan(0.5 * (rawErr / n));
    expect(Math.abs(f.x[1] - trueV)).toBeLessThan(0.5); // it learns the velocity it was never told
  });
  it("the gain falls as the filter becomes sure", () => {
    let f = kf.init(0, 4); const g: number[] = [];
    for (let i = 0; i < 50; i++) { f = kf.predict(f, 0.1, 0.001); const u = kf.update(f, 0, 4); f = u.f; g.push(u.gain[0]); }
    expect(g[0]).toBeGreaterThan(g.at(-1)!);
    expect(g.at(-1)!).toBeGreaterThan(0);
  });
});
