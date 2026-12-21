/**
 * Tabular Q-learning on a grid. The worm patrols the cells marked 'W'; the agent (a Fremen scout) starts at 'S'
 * and wants to reach the sietch 'G'. Reward: +10 for the sietch, -10 for being eaten, -0.1 per step.
 * Q(s,a) <- Q(s,a) + alpha * (r + gamma * max_a' Q(s',a') - Q(s,a))
 */
export const ACTIONS = [[-1, 0], [1, 0], [0, -1], [0, 1]] as const; // up, down, left, right
export interface World { rows: string[] }
export const DEFAULT_WORLD: World = { rows: [
  "S....",
  ".WW..",
  ".W.W.",
  "...W.",
  ".W..G",
] };
const find = (w: World, ch: string) => { for (let r = 0; r < w.rows.length; r++) { const c = w.rows[r].indexOf(ch); if (c >= 0) return { r, c }; } throw new Error(`no ${ch}`); };
export const startOf = (w: World) => find(w, "S");
export interface Tr { r: number; c: number; reward: number; done: boolean }
export function move(w: World, r: number, c: number, a: number): Tr {
  const [dr, dc] = ACTIONS[a];
  let nr = r + dr, nc = c + dc;
  if (nr < 0 || nc < 0 || nr >= w.rows.length || nc >= w.rows[0].length) { nr = r; nc = c; }
  const ch = w.rows[nr][nc];
  if (ch === "G") return { r: nr, c: nc, reward: 10, done: true };
  if (ch === "W") return { r: nr, c: nc, reward: -10, done: true };
  return { r: nr, c: nc, reward: -0.1, done: false };
}
export type Q = number[][][]; // [r][c][action]
export const emptyQ = (w: World): Q => w.rows.map((row) => Array.from(row, () => [0, 0, 0, 0]));
export const greedy = (q: Q, r: number, c: number) => { let b = 0; q[r][c].forEach((v, i) => { if (v > q[r][c][b]) b = i; }); return b; };
export function episode(w: World, q: Q, rand: () => number, alpha: number, gamma: number, epsilon: number, maxSteps = 200): { steps: number; total: number; reached: boolean } {
  let { r, c } = startOf(w), total = 0;
  for (let t = 0; t < maxSteps; t++) {
    const a = rand() < epsilon ? Math.floor(rand() * 4) : greedy(q, r, c);
    const tr = move(w, r, c, a);
    const target = tr.reward + (tr.done ? 0 : gamma * Math.max(...q[tr.r][tr.c]));
    q[r][c][a] += alpha * (target - q[r][c][a]);
    total += tr.reward; r = tr.r; c = tr.c;
    if (tr.done) return { steps: t + 1, total, reached: w.rows[r][c] === "G" };
  }
  return { steps: maxSteps, total, reached: false };
}
/** Follow the greedy policy from the start. */
export function policyPath(w: World, q: Q, maxSteps = 60): { r: number; c: number }[] {
  let { r, c } = startOf(w);
  const path = [{ r, c }];
  for (let t = 0; t < maxSteps; t++) {
    const tr = move(w, r, c, greedy(q, r, c));
    r = tr.r; c = tr.c; path.push({ r, c });
    if (tr.done) break;
  }
  return path;
}
