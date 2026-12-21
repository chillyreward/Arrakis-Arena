/** 2048 rules on an n × n board, pure so they can be tested. dir: 0 left, 1 up, 2 right, 3 down. */
export type B = number[][];
export const empty = (n: number): B => Array.from({ length: n }, () => Array(n).fill(0));
export function spawn(b: B, rand: () => number = Math.random, p4 = 0.1): B {
  const c: [number, number][] = [];
  b.forEach((r, y) => r.forEach((v, x) => { if (!v) c.push([y, x]); }));
  if (!c.length) return b;
  const [y, x] = c[Math.floor(rand() * c.length)];
  const n = b.map((r) => [...r]); n[y][x] = rand() < p4 ? 4 : 2; return n;
}
export function slideRow(r: number[]) {
  const t = r.filter(Boolean); let gain = 0; const o: number[] = [];
  for (let i = 0; i < t.length; i++) { if (t[i] === t[i + 1]) { o.push(t[i] * 2); gain += t[i] * 2; i++; } else o.push(t[i]); }
  while (o.length < r.length) o.push(0);
  return { row: o, gain };
}
const tr = (b: B): B => b[0].map((_, x) => b.map((r) => r[x]));
const rev = (b: B): B => b.map((r) => [...r].reverse());
export function move(b: B, dir: number): { b: B; gain: number; moved: boolean } {
  let g = b;
  if (dir === 1) g = tr(g); else if (dir === 2) g = rev(g); else if (dir === 3) g = rev(tr(g));
  let gain = 0; g = g.map((r) => { const s = slideRow(r); gain += s.gain; return s.row; });
  if (dir === 1) g = tr(g); else if (dir === 2) g = rev(g); else if (dir === 3) g = tr(rev(g));
  const moved = g.some((r, y) => r.some((v, x) => v !== b[y][x]));
  return { b: g, gain, moved };
}
export const canMove = (b: B) => [0, 1, 2, 3].some((d) => move(b, d).moved);
export const maxTile = (b: B) => Math.max(...b.flat());
